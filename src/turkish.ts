// The SDK ships no Turkish, so its connect window, account flow and failures get their Turkish words here.
// The module words this page does not draw, and the rarer failures, stay English.

import { builtInFailureMessages, builtInModuleMessages } from '@tensorpass/aiconnect-react';
import type { FailureMessages, ModuleMessages, PickerMessages, WebAccountMessages } from '@tensorpass/aiconnect-react';

const messages: PickerMessages = {
  dir: 'ltr',
  title: 'Yapay zekânı bağla',
  close: 'Kapat',
  back: 'Geri',
  help: 'Nasıl çalışır',
  aboutTitle: 'Bu sitede kendi yapay zekân',
  aboutPoints: [
    'Yapay zekâ hesapların bilgisayarındaki AI Wallet eklentisinde kalır.',
    'Bu site cüzdandan cevap ister; anahtarlarını ve diğer sohbetlerini görmez.',
    'Her site için hesabı sen seçersin, istediğin an cüzdandan kapatırsın.',
  ],
  checking: '{wallet} aranıyor',
  connectTitle: 'Burada kendi yapay zekânı kullan',
  connectText: '{wallet} bu siteye, zaten ödediğin yapay zekâ planıyla cevap verir.',
  connectButton: '{wallet} ile bağlan',
  waitingTitle: '{wallet} penceresinden devam et',
  waitingText: 'Penceresi açık. Henüz hesap yoksa orada bir yapay zekâ hesabı ekle, bu siteyi onayla, sonra buraya dön: '
    + 'cevap bu sayfada görünür.',
  installTitle: 'ChatGPT, Claude ya da Gemini planını burada kullan',
  installText: (browser) => `AI Wallet eklentisini ${browser ?? 'tarayıcına'}${browser ? ' tarayıcısına' : ''} ekle. `
    + 'Bu site, zaten ödediğin yapay zekâ planıyla cevap verir: ChatGPT, Claude, Gemini, Grok ve diğerleri.',
  addToBrowser: (browser) => `${browser} tarayıcısına ekle`,
  installButton: 'AI Wallet\'ı kur',
  safariAlreadyAdded: 'Zaten ekledin mi? Safari\'nin araç çubuğunda AI Wallet\'a tıkla ve her web sitesinde her zaman '
    + 'izin ver.',
  phone: {
    appTitle: 'Yapay zekânı bu cihazda kullan',
    appText: 'TensorPass uygulaması yapay zekâ hesaplarını bu cihazda tutar ve onayladığın sitelere cevap verir. '
      + 'Uygulamayı kur, sonra Safari\'de AI Wallet\'a izin ver.',
    alreadyAdded: 'Zaten ekledin mi? Safari\'nin adres çubuğundaki sayfa menüsüne, sonra AI Wallet\'a dokun ve her web '
      + 'sitesinde her zaman izin ver.',
    appButton: 'TensorPass uygulamasını indir',
    switchTitle: 'Safari\'de ya da TensorPass\'te devam et',
    switchText: 'Yapay zekânı Safari\'de AI Wallet ile ya da TensorPass uygulamasında kullan. Bu sayfayı birinde aç.',
    appOnlyTitle: 'TensorPass\'te devam et',
    appOnlyText: 'Bu site yapay zekânı TensorPass uygulamasında kullanabilir. Bu sayfayı orada aç.',
    safariButton: 'Safari\'de aç',
    appBrowserButton: 'TensorPass\'te aç',
  },
  android: {
    title: 'Yapay zekânı bu telefonda kullan',
    text: 'Bu site, telefonundaki TensorPass uygulaması üzerinden senin yapay zekâ hesaplarınla cevap verir.',
    button: 'TensorPass\'i kullan',
    blockedTitle: 'Bu sitenin TensorPass uygulamasına ulaşmasına izin ver',
    blockedText: 'Tarayıcın bu sitenin telefonundaki uygulamalara ulaşmasını engelliyor. Chrome\'da sitenin izinlerini '
      + 'aç ve cihazdaki uygulamalara izin ver. İzin verince TensorPass düğmesi buraya geri gelir.',
    allowLine: 'Tarayıcı, sitenin bu cihazdaki uygulama ve hizmetlere erişmesini sorarsa izin ver.',
  },
  refusals: {
    declined: {
      title: 'Bu siteyi reddettin',
      text: 'Yapay zekânı burada kullanmak için yeniden bağlan ve siteyi {wallet} içinde onayla.',
      action: 'Yeniden bağlan',
    },
    closed: {
      title: '{wallet} penceresi kapandı',
      text: 'Bağlantıyı tamamlamak için yeniden aç.',
      action: '{wallet} penceresini aç',
    },
    interrupted: {
      title: '{wallet} yarıda kaldı',
      text: 'Bağlantıyı tamamlamak için yeniden aç.',
      action: '{wallet} penceresini aç',
    },
    failed: { title: '{wallet} bağlanamadı', text: '', action: 'Yeniden dene' },
  },
};

const webMessages: WebAccountMessages = {
  connect: {
    title: 'Yapay zekânı bağla',
    text: 'Bu sitede sana cevap verecek hesabı seç.',
    continueWith: '{account} ile devam et',
    tensorpassLine: 'Uygun oldukça ücretsiz cevap',
    withApp: 'TensorPass uygulamasıyla devam et',
    walletLine: 'Orada eklediğin hesaplar',
    byExtension: 'Eklenti',
    byApp: 'Uygulama',
    more: 'Diğer sağlayıcılar',
    afterInstall: 'Eklentiyi ekledikten sonra bu sayfayı yenile.',
    reload: 'Sayfayı yenile',
  },
  signingInTitle: '{account} penceresinden devam et',
  signingInText: 'Orada giriş yap. Bu sayfa kendiliğinden devam eder.',
  cancel: 'Vazgeç',
  answers: { tensorpass: 'TensorPass planın cevap veriyor', openrouter: 'OpenRouter hesabın cevap veriyor' },
  storedText: 'Bu site girişini bu tarayıcıda saklar ve sitenin kodu onu okuyabilir. AI Wallet eklentisi hesaplarını '
    + 'sitelerin erişemeyeceği yerde tutar.',
  signOut: 'Çıkış yap',
  failures: {
    declined: '{account} girişini iptal ettin.',
    failed: '{account} girişi tamamlanamadı. Yeniden dene.',
    expired: '{account} girişi çok uzun sürdü. Yeniden dene.',
  },
  activeKey: {
    text: 'Bu siteden çıktın. {account} anahtarın, sen silene kadar çalışır.',
    link: 'Anahtarı {account} sitesinde sil',
  },
  plan: {
    title: 'TensorPass hesabının henüz planı yok',
    text: 'Cevabı burada almak için bir plan seç. Sorun saklanır, plan açılınca cevaplanır.',
    weekTitle: 'Bu haftanın ücretsiz cevaplarını kullandın',
    weekText: 'Cevabı burada almak için bir plan seç. Sorun saklanır, plan açılınca cevaplanır. Ücretsiz cevapların '
      + 'pazartesi yenilenir.',
    choose: '{plan} planını seç',
    perMonth: 'Ayda {price}',
    waiting: 'TensorPass sekmesinde tamamla. Plan açılınca sohbet cevap verir.',
    failed: 'TensorPass planlarını göndermedi. Yeniden dene.',
  },
  free: {
    intro: 'Bu site ilk birkaç soruna giriş yapmadan, ücretsiz cevap verir. Cevapları ücretsiz yapay zekâ modelleri '
      + 'yazar; sağlayıcıları sorunu eğitim için kullanabilir.',
    left: 'Bu sitede {count} ücretsiz cevap kaldı',
    leftOne: 'Bu sitede 1 ücretsiz cevap kaldı',
    title: 'Sohbete devam et',
    used: 'Bu sitenin ücretsiz cevaplarını kullandın. Devam etmek için bir hesap seç.',
    busy: 'Bu sitede ücretsiz cevaplar bugünlük durdu. Devam etmek için bir hesap seç.',
    refused: 'Ücretsiz cevaplar burada kullanılamıyor. Devam etmek için bir hesap seç.',
  },
};

const moduleMessages: ModuleMessages = {
  ...builtInModuleMessages.en,
  connect: 'Yapay zekânı bağla',
  answersWith: 'Cevap veren',
  accountMenu: 'Hesap',
  signOutOf: '{account} hesabından çık',
  close: 'Kapat',
  retry: 'Yeniden dene',
  guardQuestion: 'Bu sohbet siteyle ilgili soruları cevaplar. Erasmus sürecini sor.',
  guardAnswer: 'Bu cevap sitenin kurallarına uymadığı için gösterilmedi. Başka türlü sormayı dene.',
  guardTooLong: 'Bu gönderilemeyecek kadar uzun. Sorunu kısaltıp yeniden dene.',
};

const failureMessages: FailureMessages = {
  ...builtInFailureMessages.en,
  codes: {
    ...builtInFailureMessages.en.codes,
    free_used: 'Bu sitedeki ücretsiz cevaplarını kullandın. Sormaya devam etmek için giriş yap.',
    free_busy: 'Bu sitede ücretsiz cevaplar bugünlük durdu. Sormaya devam etmek için giriş yap.',
    free_refused: 'Ücretsiz cevaplar burada kullanılamıyor. Sormaya devam etmek için giriş yap.',
    account_limit: '{account} şimdilik kullanım sınırına ulaştı. Sonra yeniden dene ya da {wallet} içinde başka bir '
      + 'hesap seç.',
    conversation_too_long: 'Bu sohbet {account} için fazla uzun. Yeni bir pano başlat.',
    provider_down: '{account} şu an cevap vermiyor. Birazdan yeniden dene.',
    provider_unreachable: '{account} hesabına ulaşılamadı. İnternetini kontrol edip yeniden dene.',
    answer_interrupted: 'Cevap yarıda kaldı. Tamamını almak için yeniden sor.',
    wallet_locked: '{wallet} kilitli. Kilidini aç, sonra yeniden dene.',
    no_account: '{wallet} içinde henüz yapay zekâ hesabı yok. Bir tane ekle, sonra yeniden dene.',
    site_not_connected: 'Bu site henüz yapay zekâna bağlı değil. Bağla, sonra yeniden dene.',
    site_declined: 'Bu siteyi {wallet} içinde reddettin. Onaylamak için yeniden bağlan.',
    wallet_error: '{wallet} cevap veremedi. Birazdan yeniden dene.',
  },
  generic: 'Bir şey ters gitti. Birazdan yeniden dene.',
};

export const TURKISH = { messages, webMessages, moduleMessages, failureMessages };
