---
slug: hardened-local-llm-inference-gateway
name: Hardened Local LLM Inference Gateway
problem: Expose local llama.cpp endpoints securely over HTTPS with token auth, rate limiting, and zero open router ports
stack:
  - llama.cpp
  - Nginx
  - SSL/TLS
  - WireGuard/FRP
description: A reference architecture for exposing local llama.cpp endpoints over HTTPS via Nginx, SSL/TLS, token auth, and rate limiting. Zero open router ports.
category: Control plane & safety
started: 2026-12-31
---

Your applications need a local model over HTTPS. Opening the model
port directly exposes an unauthenticated service to the internet.
This design puts Nginx in front of it, checks the token and rate
limit there, and keeps the model on localhost. Only this machine can
reach the model server. Everything below protects that boundary.

## TL;DR

- One public port (443). The model server listens on localhost only.
- Nginx checks a token and rate-limits before any request reaches
  the GPU.
- One shared token, one GPU, one host. No databases, no auth
  service.
- What it does not do: per-user identity, multi-host scaling,
  dashboards. Those are later architectures, not features to bolt
  on.

## Why this design

Teams want a private LLM their applications can call over HTTPS. The
obvious move — open the model server's port to the internet — puts
an unauthenticated, unencrypted, unthrottled service on the public
network. The model server has no login, no encryption, and no way to
slow an abuser down. Under attack it does not return errors. It eats
the GPU.

The other extreme — no public endpoint at all, a VPN for everyone —
is safe but useless for anything that cannot join a VPN: CI runners,
partner systems, scheduled jobs.

So the design puts one guarded door in front of the model, and keeps
the model itself behind it. Nginx is the door. The model never meets
the internet.

## Five rules

1. **The model binds to localhost only.** A firewall rule backs this
   up. If one control fails, the other still holds.
2. **One door.** All public traffic enters through Nginx. Policy
   lives in one place, where it can be checked and logged.
3. **Check before the model.** Authentication happens at the door,
   not inside. A bad request never touches the GPU.
4. **Fail closed.** A missing token file or a bad config means no
   service. Never a service without checks.
5. **Boring tools.** Nginx and `llama.cpp` are old and well
   understood. No custom code in the request path.

## Architecture

![Request flow: client to Nginx on port 443, then to llama.cpp on localhost 8080](/images/architectures/gateway-diagram.svg)

| Zone | Component | Who can reach it |
|---|---|---|
| Public | Client applications | Anyone with the token |
| The door | Nginx (`:443`) | The internet. Checks, encrypts, throttles. |
| Private | `llama.cpp` (`127.0.0.1:8080`) | Only Nginx, from inside this machine |
| Network | Firewall | Default-deny. Ports 22 and 443 only. |

### How a request travels

1. The client sends a request over HTTPS, with a token in the
   header.
2. Nginx decrypts it and checks the token. Wrong token: `401`. The
   request stops here.
3. The rate limiter admits or refuses (`429`) based on the client's
   IP.
4. Admitted requests go to the model on localhost. Responses stream
   back as they are generated, not buffered.

### Why a gateway in front of the model?

A firewall can say who may connect. It cannot say whether they are
authorized, and it cannot slow anyone down. The gateway does all
three. The firewall is only a backstop.

### Why localhost only?

Because it is cheap insurance. If a deploy script ever binds the
model to all interfaces, the firewall still blocks it. If a firewall
rule is ever loosened, the bind still protects the model. Either
control alone is one mistake from exposure. Together they are two.

### Why TLS at the door, plain HTTP inside?

The link inside the machine never leaves the machine. Encrypting it
buys nothing. Terminating once at the door also means the model
server needs no certificates at all.

### Why one shared token?

For a small team it is the cheapest thing that still counts as
authentication. The cost is real: no per-user identity, no
revocation for one person, no per-user limits. Rotating the token is
a team-wide event. Accept that for now. When it hurts, replace the
token check with an `auth_request` call to a small auth service —
still no gateway framework, still no custom code in the hot path.

### Why rate-limit by IP?

The scarce thing is GPU time, not bandwidth. A limit tuned to real
traffic stops one runaway client from taking the whole GPU. The
cost: behind a company NAT, one shared IP shares one budget. Raise
the limit or move to per-token limits when that bites.

### Why no custom gateway code?

Every line of custom code in the hot path is a place an auth bug can
live. Nginx `if` checks are famously fragile, so this design keeps
the check to one comparison, in one block, and proves it with a
`401` test in the appendix. If that check ever needs to grow, the
answer is a separate auth service behind `auth_request` — not a
framework.

## What this gives up

- **Shared token means shared trust.** Anyone with the token can use
  the full GPU. Treat it like a password. Rotate it when the team
  changes.
- **One host.** If the GPU machine dies, inference dies. There is no
  failover. That is a choice, not an oversight.
- **No visibility.** You get Nginx logs. No latency or token-usage
  dashboards. Measure before you add users.
- **One model.** Choosing a model is a host-level decision. Several
  models means several hosts or a router — a different architecture.

## Failure modes

| Failure | What you see | What to do |
|---|---|---|
| Model process dies | 502 from the gateway | `systemctl status llama-server` — it restarts itself |
| Bad Nginx config | Reload refused; old config keeps running | Fix it, re-run `nginx -t` |
| Certificate expires | Public clients get TLS errors; internal health is fine | `certbot renew` runs on a timer |
| Token file missing | Config test fails; reload refused — service stays safe | Restore the file, reload |
| Rate limit hit | 429 from the gateway; model untouched | Wait, or raise `rate` if real traffic needs it |
| Host power or network loss | Total outage | No failover by design. Restore power or network |

## Where it grows next

Each step replaces one choice. None of them break the main idea.

1. **Per-user identity.** Replace the shared token with
   `auth_request` to a small auth service. Add per-token rate
   limits.
2. **More than one host.** A second gateway behind a load balancer,
   or one gateway routing to several hosts. Localhost-only still
   holds on each host.
3. **Visibility.** Structured access logs first, then a metrics
   endpoint on the gateway. Still no custom code in the request
   path.
4. **Private only.** Replace the public gateway with a WireGuard
   tunnel. The model setup does not change. The door disappears.

## Appendix: reference implementation

The configuration below implements the choices above. It is a
reference, not the architecture.

### Host prerequisites

Ubuntu 22.04+, NVIDIA GPU with driver, a domain name pointing at the
host, `sudo`. Build `llama.cpp` with CUDA and run it as a systemd
service bound to `127.0.0.1:8080`. Verify with:

```bash
curl http://127.0.0.1:8080/health
```

### Firewall

```bash
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose   # 8080 must not appear
```

### Gateway config

`/etc/nginx/sites-available/llm-gateway` (token kept in a separate
`chmod 600` include file, `/etc/nginx/llm-token.conf`):

```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

upstream llama_backend {
    server 127.0.0.1:8080;
    keepalive 16;
}

server {
    listen 80;
    server_name llm.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name llm.example.com;

    ssl_certificate     /etc/ssl/certs/llm.example.com.pem;
    ssl_certificate_key /etc/ssl/private/llm.example.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;

    client_max_body_size 16m;

    location /v1/ {
        limit_req zone=api burst=20 nodelay;

        include /etc/nginx/llm-token.conf;
        if ($http_authorization != "Bearer $llm_token") {
            return 401;
        }

        proxy_pass http://llama_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header Connection "";
        proxy_buffering off;
        proxy_read_timeout 300s;
    }

    location /health {
        proxy_pass http://llama_backend/health;
        access_log off;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### Verify (all three must hold)

```bash
curl -i https://llm.example.com/v1/models                                    # 401, no token
curl https://llm.example.com/v1/models -H "Authorization: Bearer YOUR_TOKEN" # 200
curl https://llm.example.com/v1/chat/completions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "Qwen3-4B-Instruct-2507-Q4_K_M", "messages": [{"role": "user", "content": "Hello"}]}'
```

If the first command returns anything other than 401, the design is
not in effect. Stop and fix it before inviting anyone in.
