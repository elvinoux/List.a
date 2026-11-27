import { ref } from 'vue'

// Store screens speak English or Cebuano. The choice is saved on this phone only.
// Owner screens stay in English.
const KEY = 'lista-lang'
const saved = (() => { try { return localStorage.getItem(KEY) } catch { return null } })()
export const lang = ref(saved === 'ceb' ? 'ceb' : 'en')
export function setLang(l) {
  lang.value = l
  try { localStorage.setItem(KEY, l) } catch { /* private mode: still works until the app closes */ }
  document.documentElement.lang = l
}
document.documentElement.lang = lang.value

// t('key', { n: 3 }) -> text with {n} filled in. Falls back to English, then to the key.
export function t(key, params = {}) {
  const s = DICT[lang.value]?.[key] ?? DICT.en[key] ?? key
  return s.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? '')
}

const DICT = {
  en: {
    // Tabs and header
    'tab.sell': 'Sell', 'tab.restock': 'Restock', 'tab.today': 'Today', 'tab.expenses': 'Expenses', 'tab.profile': 'Profile',
    'head.store': 'Store', 'head.salesToday': 'Sales today', 'head.restockFor': 'Restock for', 'head.piecesToAdd': 'Pieces to add',
    'head.expensesToday': 'Expenses today', 'head.lock': 'Lock',

    // Common
    'common.saving': 'Saving…', 'common.cancel': 'Cancel', 'common.undo': 'Undo', 'common.keep': 'Keep', 'common.void': 'Void',
    'common.tryAgain': 'Try again', 'common.left': '{n} left', 'common.voidedAt': 'Voided {time}',
    'err.offline': 'Not saved. No signal. Try again.', 'err.other': 'Not saved. Something went wrong. Try again.',

    // Sell
    'sell.title': 'What did they buy?', 'sell.sub': 'Tap the item.', 'sell.empty': 'No items here yet.',
    'sell.each': '{price} each · {n} left on shelf', 'sell.howMany': 'How many?', 'sell.total': 'Total {amount}',
    'sell.overStock': 'The app says only {n} left. Save anyway if it’s really on the shelf.',
    'sell.save': 'Save sale', 'sell.saved': 'Saved: {name} × {n}, {amount}', 'sell.undone': 'Undone. It shows as voided.',
    'tile.waitingPrice': 'Waiting for price',
    'cat.All': 'All', 'cat.Drinks': 'Drinks', 'cat.Food': 'Food', 'cat.Repack': 'Repack', 'cat.Personal care': 'Personal care', 'cat.Other': 'Other',

    // Restock
    'restock.title': 'What did you buy?', 'restock.sub': 'Press + for each item you bought. Then save once at the bottom.',
    'restock.onShelf': 'On shelf now: {n}', 'restock.low': 'Low on stock, restock this item',
    'restock.add': 'Add Item', 'restock.save': 'Save restock ({n} items)', 'restock.save1': 'Save restock (1 item)', 'restock.clear': 'Clear',
    'restock.saved': 'Restock saved: {items} items, {pieces} pieces', 'restock.undone': 'Restock undone.',
    'restock.remove': 'Remove', 'restock.removePending': 'Waiting for the owner to remove',

    // Remove item
    'remove.title': 'Remove {name}?', 'remove.why': 'Why remove it?',
    'remove.note': 'The owner checks first. The item stays until the owner removes it.',
    'remove.r1': 'Not selling anymore', 'remove.r2': 'Expired or spoiled', 'remove.r3': 'Wrong or double item', 'remove.r4': 'Supplier stopped it',
    'remove.placeholder': 'Write the reason here', 'remove.needReason': 'Write a reason first (3 letters or more).',
    'remove.send': 'Send to owner', 'remove.sent': 'Sent. The owner will check {name}.',

    // Add item
    'add.title': 'Add new item', 'add.name': 'Item name', 'add.namePh': 'Example: Banana cue', 'add.looks': 'Looks like', 'add.kind': 'Kind',
    'add.bought': 'You bought it', 'add.perPiece': 'Per piece/per kilo', 'add.perBundle': 'Per bundle', 'add.piecesInBundle': 'Pieces in one bundle',
    'add.pcs': '{n} pcs', 'add.custom': 'Custom', 'add.howManyPcs': 'How many pieces?', 'add.customPh': 'Example: 36',
    'add.costBundle': 'How much did one bundle cost? ₱', 'add.costPiece': 'How much did one piece or kilo cost? ₱',
    'add.notNumber': 'Type a number, like 300.', 'add.perPieceCalc': '{paid} ÷ {n} pcs =', 'add.perPieceResult': '{cost} per piece',
    'add.onShelf': 'How many pieces or kilos on the shelf now?', 'add.ownerPrice': 'The owner sets the selling price. You can sell it once it has one.',
    'add.adding': 'Adding…', 'add.save': 'Add item', 'add.added': 'Added {name}. Waiting for the owner to set the selling price.',

    // Today
    'today.title': 'Today’s list', 'today.sub': '{n} sales. Wrong entry? Tap Void. The owner sees every void.',
    'today.empty': 'No sales yet today. Go to Sell to add one.', 'today.voidQ': 'Void this sale?', 'today.voided': 'Voided: {name} × {n}',

    // Expenses
    'exp.title': 'Expenses', 'exp.sub': 'Write down every peso you take from the store money.',
    'exp.sales': 'Sales today', 'exp.spent': 'Expenses today', 'exp.net': 'Left after expenses',
    'exp.empty': 'No expenses today.', 'exp.add': 'Add expense', 'exp.voidQ': 'Void this expense?', 'exp.voided': 'Voided: {name}',
    'exp.sheetTitle': 'Add expense', 'exp.name': 'What did you pay for?', 'exp.namePh': 'Example: Ice',
    'exp.q1': 'Ice', 'exp.q2': 'Plastic bags', 'exp.q3': 'Transport', 'exp.q4': 'Load', 'exp.q5': 'Electricity', 'exp.q6': 'Water',
    'exp.amount': 'How much? ₱', 'exp.reason': 'Why?', 'exp.reasonPh': 'Example: For the soft drinks',
    'exp.save': 'Save expense', 'exp.saved': 'Saved: {name}, {amount}', 'exp.notNumber': 'Type the amount, like 50.',

    // Profile
    'profile.title': 'Profile', 'profile.sub': 'This phone’s store details.',
    'profile.name': 'Store name', 'profile.email': 'Email', 'profile.status': 'Status', 'profile.setUp': 'Set up on',
    'profile.approved': 'Approved by the owner', 'profile.waiting': 'Waiting for the owner',
    'profile.language': 'Language', 'profile.languageSub': 'Choose the language for this phone.',
    'profile.lock': 'Lock this phone', 'profile.lockNote': 'This phone stays logged in. Open it again with the store PIN — no email or password needed.',
    'profile.newPhone': 'Moving to a new phone? Log in there with the store email and password. The owner can log this phone out from Stocks.',

    // PIN and waiting
    'pin.enter': 'Enter 4-digit PIN', 'pin.wrong': 'Wrong PIN. Try again.',
    'pin.choose': 'Choose a 4-digit PIN', 'pin.chooseSub': 'Store keepers enter this to open the app.',
    'pin.again': 'Type the PIN again', 'pin.againSub': 'To make sure it’s right.', 'pin.mismatch': 'The PINs don’t match. Start again.',
    'pin.notSaved': 'Not saved. Check your signal and try again.', 'pin.delete': 'Delete', 'pin.digits': '{n} of 4 digits',
    'wait.title': 'Waiting for the owner',
    'wait.body': '{name} is set up. Ask the owner to approve this phone in List.a. This screen updates by itself.',
    'wait.logout': 'Log out',

    // Stepper (screen readers)
    'owner.switch': 'Owner? Open the owner view', 'owner.opening': 'Opening Google…',
    'step.less': 'Less {name}', 'step.more': 'One more {name}', 'step.quick': '{n} more {name}'
  },

  // Cebuano (Bisaya). Plain everyday words; common English store words (item, save, stock) kept as people say them.
  ceb: {
    'tab.sell': 'Baligya', 'tab.restock': 'Restock', 'tab.today': 'Karon', 'tab.expenses': 'Gasto', 'tab.profile': 'Profile',
    'head.store': 'Tindahan', 'head.salesToday': 'Halin karon', 'head.restockFor': 'Restock sa', 'head.piecesToAdd': 'Idugang',
    'head.expensesToday': 'Gasto karon', 'head.lock': 'I-lock',

    'common.saving': 'Gi-save pa…', 'common.cancel': 'Ayaw na', 'common.undo': 'Bawion', 'common.keep': 'Ayaw', 'common.void': 'I-void',
    'common.tryAgain': 'Sulayi usab', 'common.left': '{n} nabilin', 'common.voidedAt': 'Gi-void {time}',
    'err.offline': 'Wala na-save. Walay signal. Sulayi usab.', 'err.other': 'Wala na-save. Naay sayop. Sulayi usab.',

    'sell.title': 'Unsa ilang gipalit?', 'sell.sub': 'Pindota ang item.', 'sell.empty': 'Wala pay item dinhi.',
    'sell.each': '{price} matag usa · {n} nabilin sa estante', 'sell.howMany': 'Pila ka buok?', 'sell.total': 'Total {amount}',
    'sell.overStock': '{n} na lang ang nabilin sumala sa app. I-save gihapon kung naa gyud sa estante.',
    'sell.save': 'I-save ang halin', 'sell.saved': 'Na-save: {name} × {n}, {amount}', 'sell.undone': 'Nabawi na. Makita kini nga gi-void.',
    'tile.waitingPrice': 'Naghulat pa sa presyo',
    'cat.All': 'Tanan', 'cat.Drinks': 'Ilimnon', 'cat.Food': 'Pagkaon', 'cat.Repack': 'Repack', 'cat.Personal care': 'Gamit sa lawas', 'cat.Other': 'Uban pa',

    'restock.title': 'Unsa imong gipalit?', 'restock.sub': 'Pindota ang + sa matag item nga imong gipalit. Dayon i-save sa ubos.',
    'restock.onShelf': 'Naa sa estante: {n}', 'restock.low': 'Hapit na mahurot, palita na ni',
    'restock.add': 'Dugang Item', 'restock.save': 'I-save ang restock ({n} ka item)', 'restock.save1': 'I-save ang restock (1 ka item)', 'restock.clear': 'Limpyohan',
    'restock.saved': 'Na-save ang restock: {items} ka item, {pieces} ka buok', 'restock.undone': 'Nabawi ang restock.',
    'restock.remove': 'Tangtangon', 'restock.removePending': 'Naghulat sa tag-iya nga motangtang',

    'remove.title': 'Tangtangon ang {name}?', 'remove.why': 'Nganong tangtangon?',
    'remove.note': 'Susihon una sa tag-iya. Magpabilin ang item hangtod tangtangon sa tag-iya.',
    'remove.r1': 'Dili na ibaligya', 'remove.r2': 'Expired o dunot na', 'remove.r3': 'Sayop o doble nga item', 'remove.r4': 'Wala na sa supplier',
    'remove.placeholder': 'Isulat dinhi ang rason', 'remove.needReason': 'Isulat una ang rason (3 ka letra o labaw pa).',
    'remove.send': 'Ipadala sa tag-iya', 'remove.sent': 'Napadala na. Susihon sa tag-iya ang {name}.',

    'add.title': 'Dugang bag-ong item', 'add.name': 'Ngalan sa item', 'add.namePh': 'Pananglitan: Banana cue', 'add.looks': 'Hitsura', 'add.kind': 'Klase',
    'add.bought': 'Giunsa nimo pagpalit', 'add.perPiece': 'Por buok/por kilo', 'add.perBundle': 'Por bundle', 'add.piecesInBundle': 'Pila ka buok sa usa ka bundle',
    'add.pcs': '{n} ka buok', 'add.custom': 'Lain', 'add.howManyPcs': 'Pila ka buok?', 'add.customPh': 'Pananglitan: 36',
    'add.costBundle': 'Tagpila ang usa ka bundle? ₱', 'add.costPiece': 'Tagpila ang usa ka buok o kilo? ₱',
    'add.notNumber': 'Isulat ang numero, sama sa 300.', 'add.perPieceCalc': '{paid} ÷ {n} ka buok =', 'add.perPieceResult': '{cost} matag buok',
    'add.onShelf': 'Pila ka buok o kilo ang naa sa estante karon?', 'add.ownerPrice': 'Ang tag-iya ang mobutang sa presyo. Mabaligya na kini kung naa nay presyo.',
    'add.adding': 'Gidugang pa…', 'add.save': 'Idugang', 'add.added': 'Nadugang ang {name}. Naghulat sa tag-iya nga mobutang sa presyo.',

    'today.title': 'Lista karon', 'today.sub': '{n} ka halin. Sayop ang nasulat? Pindota ang I-void. Makita sa tag-iya ang matag void.',
    'today.empty': 'Wala pay halin karon. Adto sa Baligya aron magdugang.', 'today.voidQ': 'I-void kini nga halin?', 'today.voided': 'Gi-void: {name} × {n}',

    'exp.title': 'Gasto', 'exp.sub': 'Isulat ang matag peso nga imong gikuha sa kwarta sa tindahan.',
    'exp.sales': 'Halin karon', 'exp.spent': 'Gasto karon', 'exp.net': 'Nabilin human sa gasto',
    'exp.empty': 'Walay gasto karon.', 'exp.add': 'Dugang gasto', 'exp.voidQ': 'I-void kini nga gasto?', 'exp.voided': 'Gi-void: {name}',
    'exp.sheetTitle': 'Dugang gasto', 'exp.name': 'Unsa imong gibayran?', 'exp.namePh': 'Pananglitan: Yelo',
    'exp.q1': 'Yelo', 'exp.q2': 'Plastik', 'exp.q3': 'Pamasahe', 'exp.q4': 'Load', 'exp.q5': 'Kuryente', 'exp.q6': 'Tubig',
    'exp.amount': 'Pila? ₱', 'exp.reason': 'Nganong gigastohan?', 'exp.reasonPh': 'Pananglitan: Para sa softdrinks',
    'exp.save': 'I-save ang gasto', 'exp.saved': 'Na-save: {name}, {amount}', 'exp.notNumber': 'Isulat ang kantidad, sama sa 50.',

    'profile.title': 'Profile', 'profile.sub': 'Mga detalye sa tindahan niining cellphone.',
    'profile.name': 'Ngalan sa tindahan', 'profile.email': 'Email', 'profile.status': 'Status', 'profile.setUp': 'Gi-set up niadtong',
    'profile.approved': 'Gi-aprobahan na sa tag-iya', 'profile.waiting': 'Naghulat pa sa tag-iya',
    'profile.language': 'Pinulongan', 'profile.languageSub': 'Pilia ang pinulongan niining cellphone.',
    'profile.lock': 'I-lock kini nga cellphone', 'profile.lockNote': 'Magpabilin nga naka-log in kini nga cellphone. Ablihi pag-usab gamit ang PIN sa tindahan — dili na kinahanglan ang email o password.',
    'profile.newPhone': 'Mobalhin sa bag-ong cellphone? Mag-log in didto gamit ang email ug password sa tindahan. Ang tag-iya maka-log out niini nga cellphone gikan sa Stocks.',

    'pin.enter': 'Isulat ang 4-digit nga PIN', 'pin.wrong': 'Sayop ang PIN. Sulayi usab.',
    'pin.choose': 'Pili og 4-digit nga PIN', 'pin.chooseSub': 'Kini ang isulat sa tindera aron maablihan ang app.',
    'pin.again': 'Isulat pag-usab ang PIN', 'pin.againSub': 'Aron masiguro nga sakto.', 'pin.mismatch': 'Dili parehas ang PIN. Usba gikan sa sugod.',
    'pin.notSaved': 'Wala na-save. Tan-awa ang signal ug sulayi usab.', 'pin.delete': 'Papasa', 'pin.digits': '{n} sa 4 ka numero',
    'wait.title': 'Naghulat sa tag-iya',
    'wait.body': 'Na-set up na ang {name}. Hangyoa ang tag-iya nga aprobahan kini nga cellphone sa List.a. Mo-update ra kini nga screen.',
    'wait.logout': 'Log out',

    'owner.switch': 'Tag-iya? Ablihi ang owner view', 'owner.opening': 'Giablihan ang Google…',
    'step.less': 'Kuhaan og usa ang {name}', 'step.more': 'Dugangan og usa ang {name}', 'step.quick': 'Dugangan og {n} ang {name}'
  }
}
