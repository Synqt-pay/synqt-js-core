// Generated from SYNQT's OpenAPI spec by api-gen-rs: don't edit by hand.

/** Per method code: `allowed`, every path the method's object takes, and `required`, the paths it must have. A
 * required path below an optional object applies once that object is set. */
export const paymentMethodRules = {
  ABSA_PAY: {
    required: ["customerName.lastName"],
    allowed: ["account", "account.accountNumber", "account.accountName", "emailAddress", "passportNumber", "said", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter"],
  },
  CAPITEC_PAY: {
    required: ["customerName.lastName"],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress", "phoneNumber", "said", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter", "paymentOperatorCode"],
  },
  CARD: {
    required: ["card", "card.cardDataVault.vaultToken", "card.cardDataVault.securityCode.cipherText", "card.cardDataVault.securityCode.wrappedDEK", "card.cardDataVault.securityCode.initializationVector", "card.cardDataVault.securityCode.kekId", "paymentContacts.billingContact.personName.lastName", "paymentContacts.shippingContact.personName.lastName", "recurring.isFixedAmount", "recurring.isFixedPeriod"],
    allowed: ["card", "card.cardDataVault", "card.cardDataVault.vaultToken", "card.cardDataVault.securityCode", "card.cardDataVault.securityCode.cipherText", "card.cardDataVault.securityCode.wrappedDEK", "card.cardDataVault.securityCode.initializationVector", "card.cardDataVault.securityCode.kekId", "paymentContacts", "paymentContacts.billingContact", "paymentContacts.billingContact.addressLines", "paymentContacts.billingContact.administrativeArea", "paymentContacts.billingContact.country", "paymentContacts.billingContact.countryCode", "paymentContacts.billingContact.locality", "paymentContacts.billingContact.postalCode", "paymentContacts.billingContact.personName", "paymentContacts.billingContact.personName.titleBefore", "paymentContacts.billingContact.personName.firstName", "paymentContacts.billingContact.personName.middleName", "paymentContacts.billingContact.personName.lastName", "paymentContacts.billingContact.personName.titleAfter", "paymentContacts.billingContact.emailAddress", "paymentContacts.billingContact.phoneNumber", "paymentContacts.shippingContact", "paymentContacts.shippingContact.addressLines", "paymentContacts.shippingContact.administrativeArea", "paymentContacts.shippingContact.country", "paymentContacts.shippingContact.countryCode", "paymentContacts.shippingContact.locality", "paymentContacts.shippingContact.postalCode", "paymentContacts.shippingContact.personName", "paymentContacts.shippingContact.personName.titleBefore", "paymentContacts.shippingContact.personName.firstName", "paymentContacts.shippingContact.personName.middleName", "paymentContacts.shippingContact.personName.lastName", "paymentContacts.shippingContact.personName.titleAfter", "paymentContacts.shippingContact.emailAddress", "paymentContacts.shippingContact.phoneNumber", "paymentOperatorCode", "saveCardForFutureUse", "recurring", "recurring.idOfInitialTransaction", "recurring.isFixedAmount", "recurring.isFixedPeriod"],
  },
  CODE_PAYMENT: {
    required: ["account.accountName", "paymentOperatorCode", "emailAddress", "phoneNumber", "paymentLocation", "paymentLocation.postalCode", "paymentLocation.city", "paymentLocation.district"],
    allowed: ["account", "account.accountName", "paymentOperatorCode", "emailAddress", "phoneNumber", "paymentLocation", "paymentLocation.postalCode", "paymentLocation.city", "paymentLocation.district"],
  },
  CRYPTO_OFFLINE: {
    required: ["paymentOperatorCode"],
    allowed: ["paymentOperatorCode", "emailAddress"],
  },
  DUITNOW: {
    required: ["account", "account.accountName"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress"],
  },
  EWALLET: {
    required: ["paymentOperatorCode"],
    allowed: ["account", "account.accountName", "emailAddress", "phoneNumber", "paymentOperatorCode"],
  },
  FNB_DIRECT_EFT: {
    required: ["customerName", "customerName.firstName", "customerName.lastName", "emailAddress", "account", "account.accountNumber"],
    allowed: ["customerName", "customerName.firstName", "customerName.lastName", "emailAddress", "account", "account.accountNumber", "passportNumber", "said"],
  },
  FPX: {
    required: ["account", "account.accountName", "account.accountType", "paymentOperatorCode"],
    allowed: ["account", "account.accountName", "account.accountType", "emailAddress", "paymentOperatorCode"],
  },
  IMPS: {
    required: ["account", "account.accountName"],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress"],
  },
  MOBILE_MONEY: {
    required: ["account", "account.accountName", "phoneNumber"],
    allowed: ["account", "account.accountName", "paymentOperatorCode", "emailAddress", "phoneNumber"],
  },
  MOMOPAY: {
    required: [],
    allowed: ["emailAddress"],
  },
  NEDBANK_DIRECT_EFT: {
    required: ["account", "account.accountName", "said", "customerName.lastName"],
    allowed: ["account", "account.accountName", "said", "emailAddress", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter"],
  },
  NETBANKING: {
    required: [],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress", "phoneNumber", "paymentOperatorCode"],
  },
  OFFLINE: {
    required: ["customerName.firstName", "customerName.lastName"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress", "phoneNumber", "productId", "taxId", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter"],
  },
  ONLINE: {
    required: [],
    allowed: ["account", "account.accountName", "account.accountNumber", "account.accountType", "paymentOperatorCode", "emailAddress"],
  },
  OTT_VOUCHER: {
    required: ["voucherPin", "phoneNumber", "emailAddress", "customerName", "customerName.firstName", "customerName.lastName"],
    allowed: ["voucherPin", "phoneNumber", "emailAddress", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter"],
  },
  P2A_V2: {
    required: ["paymentOperatorCode"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress"],
  },
  PAYSHAP: {
    required: ["customerName.lastName", "paymentOperatorCode"],
    allowed: ["account", "account.accountName", "account.accountNumber", "phoneNumber", "emailAddress", "passportNumber", "said", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter", "paymentOperatorCode", "externalProviderCode"],
  },
  PAY_ME: {
    required: ["account", "account.accountName"],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress", "phoneNumber"],
  },
  PIXQR: {
    required: ["account", "account.accountName", "taxId"],
    allowed: ["account", "account.accountName", "taxId"],
  },
  PROMPTPAY: {
    required: ["account.accountNumber"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress"],
  },
  PSE: {
    required: ["account", "account.accountName", "emailAddress", "phoneNumber"],
    allowed: ["account", "account.accountName", "emailAddress", "phoneNumber"],
  },
  QRISPAY: {
    required: [],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress"],
  },
  QRPH: {
    required: [],
    allowed: ["account", "account.accountName", "account.accountNumber", "emailAddress", "paymentOperatorCode", "phoneNumber"],
  },
  SNAPSCAN_QR: {
    required: ["emailAddress", "customerName", "customerName.firstName", "customerName.lastName"],
    allowed: ["emailAddress", "customerName", "customerName.titleBefore", "customerName.firstName", "customerName.middleName", "customerName.lastName", "customerName.titleAfter"],
  },
  UPICOLLECT: {
    required: ["account", "account.accountName", "upiId", "emailAddress", "phoneNumber"],
    allowed: ["account", "account.accountName", "upiId", "emailAddress", "phoneNumber"],
  },
  UPIID: {
    required: ["upiId"],
    allowed: ["upiId", "emailAddress"],
  },
  UPIQR: {
    required: [],
    allowed: ["account", "account.accountName", "upiId", "emailAddress", "phoneNumber", "paymentOperatorCode"],
  },
  VAPAY: {
    required: ["paymentLocation.postalCode", "paymentLocation.city", "paymentLocation.district"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress", "phoneNumber", "paymentLocation", "paymentLocation.postalCode", "paymentLocation.city", "paymentLocation.district"],
  },
  VAPAY_VERIF: {
    required: ["account", "account.accountNumber", "paymentOperatorCode"],
    allowed: ["account", "account.accountName", "account.accountNumber", "paymentOperatorCode", "emailAddress"],
  },
  VIETQR: {
    required: ["paymentOperatorCode"],
    allowed: ["paymentOperatorCode", "emailAddress"],
  },
  ZAPPER_QR: {
    required: ["emailAddress", "customerName", "customerName.firstName", "customerName.lastName"],
    allowed: ["emailAddress", "customerName", "customerName.firstName", "customerName.lastName"],
  },
};
