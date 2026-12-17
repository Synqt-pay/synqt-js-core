<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/synqt-logo-negative.svg">
    <img alt="Synqt" src="docs/images/synqt-logo-positive.svg" width="160">
  </picture>
</p>

# SYNQT Core SDK for JavaScript (`@synqt/core`)

The SYNQT API client for JavaScript: create payins, read payin status, list the payment methods a merchant can use, build the link to SYNQT's hosted Payment Web App, and check a payment method's fields before anything is sent. Any call to SYNQT goes through this package.

It covers SYNQT API version 2 (spec 2.84). It has no DOM code: nothing touches `window`, `document` or any other browser global at import or call time, so it runs in a browser, in a web worker and in Node 20 or later (which has `fetch`). Use it on its own on your backend, or with [`@synqt/ui`](https://github.com/synqt-pay/synqt-js-ui) for the Synqt-branded payment sheet. `@synqt/ui` requires this package and re-exports its API.

This package has no card fields and never sees a card number.

## How the packages fit together

The SYNQT Web SDK is two packages, so an app includes only what it uses.

| Package | What it holds | Needs | Use it when |
|---|---|---|---|
| **@synqt/core** (this package) | The API models and client, and nothing else. No UI. The only package that talks to SYNQT. | Nothing from SYNQT but the API. | You build your own checkout screens, or you only call SYNQT from code, such as a service or a background job. |
| [@synqt/ui](https://github.com/synqt-pay/synqt-js-ui) | The payment sheet, its forms, strings, colours and fonts, and the hosted Payment Web App view. | Core | You want SYNQT to draw the payment sheet. This covers every payment method except CARD. |

**Core** is the only package that makes calls to SYNQT, so any app that creates payins or reads their status needs it. It works on its own, with no UI and no card code.

**UI** holds only the payment sheet and requires Core. Its `synqt.min.js` bundles Core and re-exports it, so one script tag gives you both, and with npm Core is installed with it.

There is no card package for the web. This SDK never collects, sees or sends a card number, which keeps it, and the pages that use it, out of PCI DSS scope for card data.


## Install

```
npm install @synqt/core
```

## Use

Your backend mints a SYNQT token for each order (`POST /auth-tokens-by-action`, action `PAYIN_CREATE`, locked to the amount). Keep the merchant's private key and secret key on the server.

```js
import {Money, Synqt} from '@synqt/core';

const synqt = new Synqt('sandbox');
const payin = synqt.payin({
    token,                       // minted by your backend for this order
    payinID: 'order-1001',       // your ID for the order: letters, digits, _ and -, up to 250
    money: new Money('250.00', 'ZAR'),
    returnURL: 'https://shop.example/return',   // https
    callbackURL: 'https://shop.example/callback',
});

const options = await payin.availablePaymentOptions();
const result = await payin.create({
    paymentMethodCode: 'CAPITEC_PAY',
    phoneNumber: '0821234567',
    customerName: {lastName: 'Doe'},
}, {customerIP: '203.0.113.7'});

// `result.type` is 'redirect' (send the payer to `result.url`) or 'instructions' (show `result.nextStep`).
const status = await payin.status();   // for display; fulfil orders from your backend's own GET /payins/{id}
```

Pass your own `fetch` to route calls through your backend or to add logging: `new Synqt('live', {fetch: myFetch})`.

## What it exports

- `Synqt`: the entry point. `new Synqt(environment, options)` with `'sandbox'`, `'live'` or `'stable'` (SYNQT's internal platform, not for merchants). `payin(...)` makes one `Payin` per order without a network call. `paymentOperators({token})` lists every bank and provider SYNQT knows.
- `Payin`: `create(paymentMethod, {customerIP})`, `availablePaymentOptions({segmentCode})`, `status()`, `setExternalReference(reference)`, and `paymentAppURL({merchantCode, paymentMethodCode, prefill, extra})`, the link to the Payment Web App.
- `validatePaymentMethod(paymentMethod)`: throws `SynqtArgumentError` for an unknown method code, a field the method does not take, or a missing required field. `create` runs it before sending.
- `Money`: an amount as decimal text and an ISO 4217 currency, such as `new Money('1250.00', 'ZAR')`. It is never rounded inside the package.
- `SynqtAPIError` (SYNQT refused a request; `httpCode` and `errors` hold its codes and the field each names) and `SynqtArgumentError` (the call is malformed, and nothing was sent). A network failure surfaces as fetch's own error. `SynqtAPIError` never holds the raw response, because SYNQT echoes what the payer typed in it.
- `environments`: the base URLs for each environment.

A payin ID can be used once. Calling `create` again with the same ID is a safe retry: it returns the existing payin, but only for the same payment method.

## Payment methods

`payin.create` takes the method as a plain object. The fields each method takes are in SYNQT's API documentation, and `validatePaymentMethod` checks them. The payment sheet in `@synqt/ui` asks the payer for exactly these fields with the same wording on every SYNQT SDK.

## Compatibility

Node 20 or later, or a current browser. The package is ES modules: `import` it, do not `require` it. `@synqt/core/internal` exposes helpers that `@synqt/ui` and this package's tests use. It is not covered by semantic versioning, so do not import it from your code.

## Licence

Apache License 2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE). Report security issues as described in [SECURITY.md](SECURITY.md).
