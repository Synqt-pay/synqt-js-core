# Changelog

## 0.3.1 (Unreleased)

First release as its own package. Until now the web SDK was one package, `@synqt/js`, with the API client and the payment sheet together. It is now split: this package (`@synqt/core`) holds the Synqt API client, and `@synqt/ui` holds the payment sheet and requires it.

- The Synqt direct API (API version 2, spec 2.84): payins, payment options, status and external references, with payment method checks before anything is sent.
- `Money`, the errors and the payment app link.
- No DOM code. Runs in browsers and Node 20 or later.
