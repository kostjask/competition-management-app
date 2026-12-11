import { isLocale, DEFAULT_LOCALE, type Locale } from "./locale";
import { formatNumber } from "./format";
import { eventSetupTranslations } from "./eventSetupTranslations";
import { applicationTranslations } from "./applicationTranslations";
import { performanceTranslations } from "./performanceTranslations";
import { entryTranslations } from "./entryTranslations";
import { musicTranslations } from "./musicTranslations";
import { scheduleTranslations } from "./scheduleTranslations";
import { scoringTranslations } from "./scoringTranslations";
import { resultsTranslations } from "./resultsTranslations";
import { judgeTranslations } from "./judgeTranslations";
import { moderatorTranslations } from "./moderatorTranslations";
import { contentTranslations } from "./contentTranslations";
export type PluralText = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;
export type TranslationValue = Record<Locale, string | PluralText>;
import { rosterTranslations } from "./rosterTranslations";
export const translations = {
  Moderator: moderatorTranslations,
  Schedule: scheduleTranslations,
  Scoring: scoringTranslations,
  Results: resultsTranslations,
  Music: musicTranslations,
  Roster: rosterTranslations,
  Content: contentTranslations,
  Setup: eventSetupTranslations,
  Application: applicationTranslations,
  Performance: performanceTranslations,
  Entry: entryTranslations,
  Registration: {
    pending: { et: "Ootel", en: "Pending", ru: "На рассмотрении" },
    approved: { et: "Heaks kiidetud", en: "Approved", ru: "Одобрено" },
    rejected: { et: "Tagasi lükatud", en: "Rejected", ru: "Отклонено" },
    cancelled: { et: "Tühistatud", en: "Cancelled", ru: "Отменено" },
    locked: { et: "Lukustatud", en: "Locked", ru: "Заблокировано" },
    organizerNext: { et: "Ootab korraldaja otsust", en: "Awaiting organizer decision", ru: "Ожидается решение организатора" },
    applicantNext: { et: "Vaata taotluse järgmisi samme", en: "Review your application's next steps", ru: "Проверьте следующие шаги по заявке" },
    contactOrganizer: { et: "Võta ühendust korraldajaga", en: "Contact the organizer", ru: "Свяжитесь с организатором" },
    incompleteDetails: { et: "Andmed vajavad täiendamist", en: "Details need completion", ru: "Необходимо дополнить данные" },
    ineligible: { et: "Osalemistingimused ei ole täidetud", en: "Participation requirements are not met", ru: "Условия участия не выполнены" },
    capacity: { et: "Vabade kohtade arv on piiratud", en: "Available places are limited", ru: "Количество мест ограничено" },
    contentFallback: { et: "Tõlge pole saadaval. Kuvatakse algkeelne tekst.", en: "Translation unavailable. Showing the original text.", ru: "Перевод недоступен. Показан исходный текст." },
  },
  Staff: {
    allInvitations: { et: "Kõik kutsed", en: "All invitations", ru: "Все приглашения" },
    crossEventHelp: { et: "Vali kutse juures võistlus. Ligipääsu saad hallata võistluse personali vaates.", en: "Choose an event when creating an invitation. Manage access on the event’s Staff page.", ru: "При создании приглашения выберите конкурс. Управляйте доступом на странице персонала конкурса." },
    chooseEvent: { et: "Vali võistlus", en: "Choose an event", ru: "Выберите конкурс" },
    mailDefault: { et: "Automaatne", en: "Automatic", ru: "Автоматически" },
    openEventStaff: { et: "Ava võistluse personal", en: "Open event staff", ru: "Открыть персонал конкурса" },
    noEvents: { et: "Kutse saatmiseks loo esmalt võistlus.", en: "Create an event before inviting staff.", ru: "Создайте конкурс, прежде чем приглашать персонал." },
    eventUnavailable: { et: "Võistlus pole saadaval", en: "Event unavailable", ru: "Конкурс недоступен" },
    pendingInvitations: { et: "Ootel kutsed", en: "Pending invitations", ru: "Ожидающие приглашения" },
    noPending: { et: "Ükski kutse ei oota vastuvõtmist.", en: "No invitations are awaiting acceptance.", ru: "Нет приглашений, ожидающих принятия." },
    history: { et: "Kutsete ajalugu", en: "Invitation history", ru: "История приглашений" },
    replaceExpired: { et: "Ligipääsu andmiseks loo uus kutse.", en: "Create a new invitation to grant access.", ru: "Чтобы предоставить доступ, создайте новое приглашение." },
    loading: { et: "Laadime personali ja kutsete olekut…", en: "Loading staff and invitation status…", ru: "Загружаем статус персонала и приглашений…" },
    readError: { et: "Olekut ei õnnestunud laadida", en: "Couldn’t load the latest status", ru: "Не удалось загрузить актуальный статус" },
    commandError: { et: "Toimingu tulemus jäi kinnitamata", en: "Couldn’t confirm the requested action", ru: "Не удалось подтвердить действие" },
    title: { et: "Võistluse personal", en: "Event staff", ru: "Персонал конкурса" },
    manageEvent: { et: "Võistluse {name} personal", en: "Manage staff for {name}", ru: "Персонал конкурса {name}" },
    eventDetails: { et: "Võistluse andmed", en: "Event details", ru: "Данные конкурса" },
    assignments: { et: "Ligipääsu määrangud", en: "Access assignments", ru: "Назначения доступа" },
    invitations: { et: "Kutsed ja ajalugu", en: "Invitations and history", ru: "Приглашения и история" },
    access: { et: "Ligipääs", en: "Access", ru: "Доступ" },
    actions: { et: "Toimingud", en: "Actions", ru: "Действия" },
    active: { et: "Ligipääs kehtib", en: "Access active", ru: "Доступ действует" },
    removedStatus: { et: "Ligipääs eemaldatud", en: "Access removed", ru: "Доступ удалён" },
    accountUnavailable: { et: "Konto ei saa ligipääsu kasutada", en: "Account cannot use access", ru: "Аккаунт не может использовать доступ" },
    judgeMissing: { et: "Kohtuniku andmed puuduvad", en: "Judge record missing", ru: "Данные судьи отсутствуют" },
    noAssignments: { et: "Ligipääsu määranguid pole. Kutse vastuvõtmine loob määrangu; ootel kutse ei anna ligipääsu.", en: "No access assignments. Accepting an invitation creates an assignment; a pending invitation grants no access.", ru: "Назначений доступа нет. Принятие приглашения создаёт назначение; ожидающее приглашение не даёт доступа." },
    readinessHelp: { et: "Ligipääs ei tähenda valmisolekut hindamiseks. Hindamisülesanded lisanduvad eraldi. Eemaldatud ligipääsu ei saa kutsega taastada.", en: "Access does not mean scoring readiness. Scoring assignments are configured separately. Invitations cannot restore removed access.", ru: "Доступ не означает готовность к оцениванию. Задания для судей настраиваются отдельно. Приглашение не восстанавливает удалённый доступ." },
    acceptedHelp: { et: "Kutse on vastu võetud. Praegust ligipääsu vaata määrangute loendist; puuduv määrang vajab administraatori ülevaatust.", en: "Invitation accepted. Check assignments for current access; a missing assignment needs administrator review.", ru: "Приглашение принято. Текущий доступ указан в назначениях; отсутствие назначения требует проверки администратором." },
    remove: { et: "Eemalda ligipääs", en: "Remove access", ru: "Удалить доступ" },
    removeNamed: { et: "Eemalda kasutaja {name} ligipääs", en: "Remove access for {name}", ru: "Удалить доступ: {name}" },
    resend: { et: "Saada uuesti", en: "Resend", ru: "Отправить снова" },
    revoke: { et: "Tühista", en: "Revoke", ru: "Отозвать" },
    resendNamed: { et: "Saada uuesti kasutajale {email}", en: "Resend invitation for {email}", ru: "Отправить снова: {email}" },
    revokeNamed: { et: "Tühista ootel kutse: {email}", en: "Revoke pending invitation for {email}", ru: "Отозвать ожидающее приглашение: {email}" },
    removeEffect: { et: "Eemaldame ainult selle võistluse valitud rolli ligipääsu. Kohtuniku andmed ja hinded säilivad. Siin ei saa ligipääsu taastada.", en: "Remove only this role's access to this event. Judge records and scores remain. Access cannot be restored here.", ru: "Будет удалён доступ только для этой роли и конкурса. Данные судьи и оценки сохранятся. Восстановление доступа здесь недоступно." },
    revokeEffect: { et: "Tühistame ainult ootel kutse. Juba antud ligipääs ei muutu.", en: "Revoke only the pending invitation. Existing accepted access remains unchanged.", ru: "Будет отозвано только ожидающее приглашение. Уже предоставленный доступ не изменится." },
    cancel: { et: "Loobu", en: "Cancel", ru: "Отмена" },
    refresh: { et: "Värskenda olekut", en: "Refresh status", ru: "Обновить статус" },
    stale: { et: "Olek pole kinnitatud. Kohalikud andmed säilivad. Enne uut toimingut värskenda olekut ja kontrolli tulemust; ära korda kutse loomist pimesi.", en: "Status is unconfirmed. Local input is preserved. Refresh and inspect the result before another action; do not blindly repeat invitation creation.", ru: "Статус не подтверждён. Введённые данные сохранены. Перед новым действием обновите статус и проверьте результат; не создавайте приглашение повторно без проверки." },
    created: { et: "Kutse loomine on kinnitatud. Kirja kohaletoimetamine pole kinnitatud.", en: "Invitation creation acknowledged. Email delivery is unconfirmed.", ru: "Создание приглашения подтверждено. Доставка письма не подтверждена." },
    resent: { et: "Kutse uuendamine on kinnitatud. Kirja kohaletoimetamine pole kinnitatud.", en: "Invitation renewal acknowledged. Email delivery is unconfirmed.", ru: "Обновление приглашения подтверждено. Доставка письма не подтверждена." },
    revoked: { et: "Kutse tühistamine on kinnitatud. Antud ligipääs ei muutunud.", en: "Invitation revocation acknowledged. Accepted access was unchanged.", ru: "Отзыв приглашения подтверждён. Предоставленный доступ не изменился." },
    removed: { et: "Ligipääsu eemaldamine on kinnitatud. Hinded ja ajalugu säilivad.", en: "Access removal acknowledged. Scores and history remain.", ru: "Удаление доступа подтверждено. Оценки и история сохранены." },
  },
  Preferences: {
    language: { et: "Konto ja kirjade keel", en: "Account and email language", ru: "Язык аккаунта и писем" },
    help: { et: "Salvestatud eelistus kehtib ka teistes seadmetes. Selle seansi keelevalik jääb esikohale.", en: "Your saved preference applies on other devices. This session's language choice takes priority.", ru: "Сохранённый язык применяется и на других устройствах. Выбор языка в этом сеансе имеет приоритет." },
    default: { et: "Vaikimisi (kirjad eesti keeles)", en: "Default (Estonian email)", ru: "По умолчанию (письма на эстонском)" },
    save: { et: "Salvesta keele-eelistus", en: "Save language preference", ru: "Сохранить язык" },
    saved: { et: "Keele-eelistus on salvestatud.", en: "Language preference saved.", ru: "Язык сохранён." },
    dateFormat: { et: "Kuupäevavorming", en: "Date format", ru: "Формат даты" },
    dateHelp: { et: "Kehtib võistluste loendis, üksikasjades ja registreerimistähtaegadel. Automaatne valik arvestab võistluse asukohaga.", en: "Applies to event lists, details and registration cutoffs. Automatic uses the event location when supported.", ru: "Применяется в списке и сведениях о конкурсах, а также для сроков регистрации. Автоматический формат учитывает место проведения, когда это возможно." },
    dateAutomatic: { et: "Automaatne", en: "Automatic", ru: "Автоматически" },
    dateSave: { et: "Salvesta kuupäevavorming", en: "Save date format", ru: "Сохранить формат даты" },
    dateSaved: { et: "Kuupäevavorming on salvestatud.", en: "Date format saved.", ru: "Формат даты сохранён." },
  },
  Flow: {
    verificationRequired: { et: "Enne sisselogimist tuleb e-post kinnitada.", en: "Verify your email before signing in.", ru: "Перед входом подтвердите адрес почты." },
    correctionHelp: { et: "Vastus ei kinnita aadressi muutmist. Mustandi taastamiseks kasuta konto praegust aadressi ja parooli.", en: "The acknowledgement does not confirm an address change. Recover your draft with the account's current email and password.", ru: "Ответ не подтверждает изменение адреса. Восстановите черновик с текущим адресом и паролем аккаунта." },
    switchForLink: { et: "Teise konto lingi kasutamiseks logi kõigepealt välja.", en: "Sign out before using a link for a different account.", ru: "Выйдите, прежде чем использовать ссылку другого аккаунта." },
    reload: { et: "Laadi salvestatud andmed uuesti", en: "Reload saved details", ru: "Загрузить сохранённые данные" },
    reloadConfirm: { et: "Kas laadida salvestatud mustand? Salvestamata muudatused asendatakse.", en: "Reload the saved draft? Unsaved changes will be replaced.", ru: "Загрузить сохранённый черновик? Несохранённые изменения будут заменены." },
    defaultLanguage: { et: "Saaja eelistus või eesti keel", en: "Recipient preference or Estonian", ru: "Предпочтение получателя или эстонский" },
    signup: { et: "Alusta stuudio registreerimist", en: "Start studio signup", ru: "Начать регистрацию студии" },
    intent: { et: "Salvestame sinu stuudio andmed mustandina. Konto loomine ei anna rolli ega osalemisluba.", en: "Your studio details are saved as a draft. Creating an account grants no role or event approval.", ru: "Данные студии сохранятся как черновик. Создание аккаунта не даёт роль или разрешение на участие." },
    studioName: { et: "Stuudio nimi", en: "Studio name", ru: "Название студии" },
    country: { et: "Riik", en: "Country", ru: "Страна" },
    city: { et: "Linn", en: "City", ru: "Город" },
    directorName: { et: "Juhi nimi", en: "Director name", ru: "Имя руководителя" },
    directorPhone: { et: "Juhi telefon (valikuline)", en: "Director phone (optional)", ru: "Телефон руководителя (необязательно)" },
    checkEmail: { et: "Kontrolli oma e-posti", en: "Check your email", ru: "Проверьте почту" },
    unconfirmed: { et: "Päring on vastu võetud. Kirja kohaletoimetamine ei ole kinnitatud.", en: "The request was accepted. Email delivery is unconfirmed.", ru: "Запрос принят. Доставка письма не подтверждена." },
    onboarding: { et: "Minu stuudio mustand", en: "My studio draft", ru: "Черновик моей студии" },
    prove: { et: "Salvestatud andmete taastamiseks tõenda konto omanikuks olemist. Kinnitamata konto ei saa tavapärast ligipääsu.", en: "Prove account ownership to recover saved details. An unverified account receives no ordinary access.", ru: "Подтвердите владение аккаунтом для восстановления данных. Неподтверждённый аккаунт не получает обычный доступ." },
    resume: { et: "Taasta mustand", en: "Recover draft", ru: "Восстановить черновик" },
    save: { et: "Salvesta mustand", en: "Save draft", ru: "Сохранить черновик" },
    saved: { et: "Mustand on salvestatud.", en: "Draft saved.", ru: "Черновик сохранён." },
    cancel: { et: "Tühista mustand", en: "Cancel draft", ru: "Отменить черновик" },
    cancelConfirm: { et: "Kas tühistada mustand? Konto säilib; tühistatud mustandit enam muuta ei saa.", en: "Cancel the draft? Your account remains; a cancelled draft cannot be edited.", ru: "Отменить черновик? Аккаунт сохранится; отменённый черновик нельзя изменить." },
    cancelled: { et: "Mustand on tühistatud. Konto ja ajalugu säilivad.", en: "The draft is cancelled. Your account and history remain.", ru: "Черновик отменён. Аккаунт и история сохранены." },
    completed: { et: "Mustandi menetlus on lõpetatud.", en: "The draft has been completed.", ru: "Работа с черновиком завершена." },
    noDraft: { et: "Salvestatud mustandit pole. Saad luua oma stuudio mustandi.", en: "There is no saved draft. You can create your studio draft.", ru: "Сохранённого черновика нет. Можно создать черновик студии." },
    forgetProof: { et: "Sulge omanikukinnitus", en: "Close owner proof", ru: "Закрыть подтверждение владельца" },
    resend: { et: "Taotle uut kinnituskirja", en: "Request a new verification email", ru: "Запросить новое письмо подтверждения" },
    correct: { et: "Paranda kinnitamata e-posti aadress", en: "Correct an unverified email address", ru: "Исправить неподтверждённый адрес почты" },
    newEmail: { et: "Uus e-posti aadress", en: "New email address", ru: "Новый адрес почты" },
    forgot: { et: "Taasta parool", en: "Recover password", ru: "Восстановить пароль" },
    reset: { et: "Määra uus parool", en: "Set a new password", ru: "Установить новый пароль" },
    send: { et: "Saada taotlus", en: "Submit request", ru: "Отправить запрос" },
    resetHelp: { et: "Kasuta parooli taastamise kirjas olevat linki. Pärast muutmist logi uuesti sisse.", en: "Use the link in your password recovery email. Sign in again after changing it.", ru: "Используйте ссылку из письма восстановления. После изменения войдите снова." },
    missingLink: { et: "Link puudub või ei ole enam saadaval. Ava viimane kiri või taotle uut linki.", en: "The link is missing or unavailable. Reopen the latest email or request a new link.", ru: "Ссылка отсутствует или недоступна. Откройте последнее письмо или запросите новую ссылку." },
    invitation: { et: "Võta kutse vastu", en: "Accept invitation", ru: "Принять приглашение" },
    intended: { et: "Kutse on mõeldud kontole {email}.", en: "This invitation is intended for {email}.", ru: "Приглашение предназначено для {email}." },
    existing: { et: "Logi sisse kutse saanud kontoga. Parooli ega profiili vastuvõtmisel ei muudeta.", en: "Sign in with the invited account. Acceptance does not replace its password or profile.", ru: "Войдите в приглашённый аккаунт. Принятие не меняет его пароль или профиль." },
    wrongAccount: { et: "Oled sisse logitud kontoga {email}. Jätkamiseks logi sisse kutse saanud kontoga.", en: "You’re signed in as {email}. Sign in to the invited account to continue.", ru: "Вы вошли как {email}. Чтобы продолжить, войдите в приглашённый аккаунт." },
    switchInvitationAccount: { et: "Vaheta kontot", en: "Switch account", ru: "Сменить аккаунт" },
    invitationNewWrongAccount: { et: "Oled sisse logitud kontoga {email}. Selle kutsega luuakse uus konto.", en: "You’re signed in as {email}. This invitation sets up a new account.", ru: "Вы вошли как {email}. Это приглашение создаёт новый аккаунт." },
    invitationPrivateWindow: { et: "Ava kutsekirja link uues privaatses brauseriaknas ja loo seal konto.", en: "Open the link from the invitation email in a private browser window to set up the account.", ru: "Откройте ссылку из письма с приглашением в приватном окне браузера, чтобы создать аккаунт." },
    invitationExpiry: { et: "Kehtib kuni", en: "Expires", ru: "Действует до" },
    invitationSetup: { et: "Loo konto", en: "Set up your account", ru: "Создайте аккаунт" },
    acceptAccess: { et: "Võta kutse vastu, et saada sellele võistlusele ligipääs.", en: "Accept this invitation to get access to this event.", ru: "Примите приглашение, чтобы получить доступ к конкурсу." },
    checkingInvitation: { et: "Kontrollime kutset…", en: "Checking the invitation…", ru: "Проверяем приглашение…" },
    invitationReadError: { et: "Kutset ei õnnestunud laadida", en: "Couldn’t load the invitation", ru: "Не удалось загрузить приглашение" },
    invitationAcceptError: { et: "Kutse vastuvõtmine jäi kinnitamata", en: "Couldn’t confirm acceptance", ru: "Не удалось подтвердить принятие" },
    invitationProfileError: { et: "Kontot ei õnnestunud kontrollida", en: "Couldn’t check your account", ru: "Не удалось проверить аккаунт" },
    refreshInvitation: { et: "Värskenda kutse olekut", en: "Refresh invitation status", ru: "Обновить статус приглашения" },
    refreshInvitationAccount: { et: "Kontrolli kontot uuesti", en: "Check account again", ru: "Проверить аккаунт ещё раз" },
    openJudging: { et: "Ava hindamine", en: "Open judging", ru: "Открыть оценивание" },
    openModeration: { et: "Ava lavakonsool", en: "Open stage console", ru: "Открыть пульт сцены" },
    invitationAlreadyAccepted: { et: "Kutse on juba vastu võetud. Võistluse avamiseks logi sisse kutse saanud kontoga.", en: "This invitation was already accepted. Sign in with the invited account to open the event.", ru: "Приглашение уже принято. Войдите в приглашённый аккаунт, чтобы открыть конкурс." },
    invitationAcceptedWithAccess: { et: "Kutse on juba vastu võetud.", en: "This invitation was already accepted.", ru: "Приглашение уже принято." },
    newAccount: { et: "Loo kutsega kinnitatud konto. Stuudio registreerimist ei ole vaja.", en: "Set up the account verified by this invitation. Studio signup is not required.", ru: "Создайте аккаунт, подтверждённый приглашением. Регистрация студии не требуется." },
    accepted: { et: "Kutse on vastu võetud. Töötaja täiendav seadistamine võib olla veel pooleli.", en: "Invitation accepted. Further staff setup may still be pending.", ru: "Приглашение принято. Дополнительная настройка сотрудника может быть не завершена." },
    terminal: { et: "Seda kutset ei saa vastu võtta. Uue kutse saamiseks pöördu korraldaja poole.", en: "This invitation cannot be accepted. Contact the organizer for a new invitation.", ru: "Это приглашение нельзя принять. Обратитесь к организатору за новым приглашением." },
    manage: { et: "Kutsed", en: "Invitations", ru: "Приглашения" },
    event: { et: "Võistlus", en: "Event", ru: "Конкурс" },
    role: { et: "Roll", en: "Role", ru: "Роль" },
    invite: { et: "Loo kutse", en: "Create invitation", ru: "Создать приглашение" },
    renew: { et: "Saada kutse uuesti", en: "Resend invitation", ru: "Повторно отправить приглашение" },
    revoke: { et: "Tühista ootel kutse", en: "Revoke pending invitation", ru: "Отозвать ожидающее приглашение" },
    revokeConfirm: { et: "Kas tühistada see ootel kutse? Vastuvõetud ligipääsu see ei eemalda.", en: "Revoke this pending invitation? This does not remove accepted access.", ru: "Отозвать ожидающее приглашение? Это не удаляет уже принятый доступ." },
    pending: { et: "Ootel", en: "Pending", ru: "Ожидает принятия" },
    expired: { et: "Aegunud", en: "Expired", ru: "Срок истёк" },
    revoked: { et: "Tühistatud", en: "Revoked", ru: "Отозвано" },
    superseded: { et: "Asendatud", en: "Superseded", ru: "Заменено" },
    acceptedStatus: { et: "Vastu võetud", en: "Accepted", ru: "Принято" },
    expires: { et: "Kehtib kuni {date}", en: "Expires {date}", ru: "Срок действия: {date}" },
    none: { et: "Kutseid pole.", en: "There are no invitations.", ru: "Приглашений нет." },
    language: { et: "Saaja kirjade keel", en: "Recipient email language", ru: "Язык писем получателя" },
  },
  Shell: {
    brand: { et: "Tantsuvõistlus", en: "Dance competition", ru: "Танцевальный конкурс" },
    home: { et: "Avaleht", en: "Home", ru: "Главная" },
    events: { et: "Võistlused", en: "Events", ru: "Конкурсы" },
    skip: { et: "Liigu põhisisu juurde", en: "Skip to main content", ru: "Перейти к основному содержимому" },
    navigation: { et: "Peamenüü", en: "Main navigation", ru: "Главная навигация" },
    menu: { et: "Menüü", en: "Menu", ru: "Меню" },
    workspaces: { et: "Tööruumid", en: "Workspaces", ru: "Рабочие разделы" },
    accountHelp: { et: "Abi kontoga", en: "Account help", ru: "Помощь с аккаунтом" },
    account: { et: "Konto", en: "Account", ru: "Аккаунт" },
    profile: { et: "Minu profiil", en: "My profile", ru: "Мой профиль" },
    login: { et: "Logi sisse", en: "Sign in", ru: "Войти" },
    loginFailure: { et: "Sisselogimine ebaõnnestus", en: "Could not sign in", ru: "Не удалось войти" },
    logout: { et: "Logi välja", en: "Sign out", ru: "Выйти" },
    logoutConfirm: { et: "Seanss lõpeb selle brauseri vahekaartidel. Salvestamata töö sellel lehel läheb kaotsi.", en: "This ends the session in tabs in this browser. Unsaved work on this page will be lost.", ru: "Сеанс завершится во вкладках этого браузера. Несохранённые изменения на этой странице будут потеряны." },
    logoutAll: { et: "Logi kõikjal välja", en: "Sign out everywhere", ru: "Выйти на всех устройствах" },
    logoutAllConfirm: { et: "Selle konto kõik seansid lõpevad. Salvestamata töö sellel lehel läheb kaotsi.", en: "This ends all sessions for this account. Unsaved work on this page will be lost.", ru: "Все сеансы этого аккаунта завершатся. Несохранённые изменения на этой странице будут потеряны." },
    cancel: { et: "Tühista", en: "Cancel", ru: "Отмена" },
    retry: { et: "Proovi uuesti", en: "Try again", ru: "Повторить" },
    unavailable: { et: "Andmeid ei saa praegu laadida.", en: "The information is unavailable right now.", ru: "Сейчас не удалось загрузить данные." },
    signInRequired: { et: "Võistluse andmete vaatamiseks logi sisse.", en: "Sign in to view protected event information.", ru: "Войдите, чтобы просмотреть закрытые данные конкурса." },
    notFound: { et: "Lehte ei leitud", en: "Page not found", ru: "Страница не найдена" },
    welcome: { et: "Vali oma järgmine tegevus", en: "Choose your next step", ru: "Выберите следующее действие" },
    welcomeText: { et: "Vaata võistlusi ja oma kontole antud ligipääsu.", en: "Browse events and review the access assigned to your account.", ru: "Просматривайте конкурсы и права доступа своего аккаунта." },
    noRoles: { et: "Taotluste esitamiseks ja nende oleku vaatamiseks pole rolli vaja.", en: "You can apply and track your applications without a role.", ru: "Вы можете подавать заявки и следить за ними без назначенной роли." },
    pendingFeature: { et: "Selle tööruumi tegevused pole veel saadaval.", en: "Actions in this workspace are not available yet.", ru: "Действия в этом рабочем разделе пока недоступны." },
    administrator: { et: "Administraator", en: "Administrator", ru: "Администратор" },
    judge: { et: "Kohtunik", en: "Judge", ru: "Судья" },
    moderator: { et: "Moderaator", en: "Moderator", ru: "Модератор" },
    representative: { et: "Stuudio esindaja", en: "Studio representative", ru: "Представитель студии" },
    customRole: { et: "Muu roll: {name}", en: "Custom role: {name}", ru: "Другая роль: {name}" },
    global: { et: "Üldine ligipääs", en: "Global access", ru: "Общий доступ" },
    unsupportedScope: { et: "See määrang ei anna ligipääsu.", en: "This assignment does not grant access.", ru: "Это назначение не предоставляет доступ." },
    eventContext: { et: "Valitud võistlus: {name}", en: "Selected event: {name}", ru: "Выбранный конкурс: {name}" },
    joined: { et: "Liitunud {date}", en: "Joined {date}", ru: "Дата регистрации: {date}" },
    readOnly: { et: "Nimi ja e-posti aadress on ainult lugemiseks.", en: "Your name and email are read-only.", ru: "Имя и адрес почты доступны только для просмотра." },
    name: { et: "Nimi", en: "Name", ru: "Имя" },
    email: { et: "E-post", en: "Email", ru: "Эл. почта" },
    roles: { et: "Rollid ja võistlused", en: "Roles and events", ru: "Роли и конкурсы" },
    password: { et: "Parool", en: "Password", ru: "Пароль" },
    showPassword: { et: "Näita parooli", en: "Show password", ru: "Показать пароль" },
    hidePassword: { et: "Peida parool", en: "Hide password", ru: "Скрыть пароль" },
    show: { et: "Näita", en: "Show", ru: "Показать" },
    hide: { et: "Peida", en: "Hide", ru: "Скрыть" },
    appearance: { et: "Välimus", en: "Appearance", ru: "Оформление" },
    currentLanguage: { et: "Keel: {language}", en: "Language: {language}", ru: "Язык: {language}" },
    auto: { et: "Võistluse järgi", en: "Venue-aware", ru: "По режиму площадки" },
    venueAppearanceHelp: { et: "Hindamisel ja lava juhtimisel öörežiim, mujal seadme teema.", en: "Night for judging and live events. Device appearance elsewhere.", ru: "Ночной режим для судейства и работы на сцене. В остальных разделах — тема устройства." },
    day: { et: "Päev", en: "Day", ru: "День" },
    night: { et: "Öö", en: "Night", ru: "Ночь" },
    system: { et: "Seadme järgi", en: "Match device", ru: "Как на устройстве" },
    systemAppearanceHelp: { et: "Kasuta seadme teemat kõikjal.", en: "Use your device’s appearance everywhere.", ru: "Использовать тему устройства во всех разделах." },
    loginUnavailable: { et: "Sisselogimine pole praegu saadaval. Proovi mõne hetke pärast uuesti.", en: "Sign-in is temporarily unavailable. Try again in a moment.", ru: "Вход временно недоступен. Попробуйте ещё раз через минуту." },
    expired: { et: "Seanss on aegunud või ligipääs muutunud", en: "Your session expired or access changed", ru: "Сеанс истёк или права доступа изменились" },
    recover: { et: "Jätkamiseks logi uuesti sisse. Selle vahekaardi töö säilib. Tegevusi automaatselt ei korrata.", en: "Sign in again to continue. Work in this tab stays in place. Actions are not retried automatically.", ru: "Войдите снова, чтобы продолжить. Данные в этой вкладке сохранятся. Действия не будут повторены автоматически." },
    verify: { et: "Kinnita e-posti aadress", en: "Verify email", ru: "Подтвердить адрес почты" },
    verifyHelp: { et: "Kinnitamiseks kasuta oma e-postile saadetud linki.", en: "Use the verification link sent to your email.", ru: "Используйте ссылку подтверждения из письма." },
    verifySuccess: { et: "E-post on kinnitatud", en: "Email verified", ru: "Адрес почты подтверждён" },
    continue: { et: "Jätka", en: "Continue", ru: "Продолжить" },
    switchAccount: { et: "Teise konto kinnitamiseks logi kõigepealt välja.", en: "Sign out before verifying a different account.", ru: "Выйдите, прежде чем подтверждать другой аккаунт." },
    utc: { et: "Ajad on UTC ajavööndis.", en: "Times are shown in UTC.", ru: "Время указано в UTC." },
    registrationUnavailable: { et: "Võistlusele kandideerimine pole veel saadaval.", en: "Event applications are not available yet.", ru: "Подача заявок на конкурс пока недоступна." },
  },
  Access: {
    home: { et: "Avalehele", en: "Go to home", ru: "На главную" },
    loading: { et: "Laadimine…", en: "Loading…", ru: "Загрузка…" },
    allowed: { et: "Ligipääs lubatud", en: "Access allowed", ru: "Доступ разрешён" },
    denied: { et: "Ligipääs keelatud", en: "Access denied", ru: "Доступ запрещён" },
  },
  Auth: {
    loginSubmit: {
      et: 'Sisselogimine',
      en: 'Login',
      ru: 'Вход'
    },
    loginButton: {
      et: 'Logi sisse',
      en: 'Sign In',
      ru: 'Войти'
    },
    registerButton: {
      et: 'Registreeri',
      en: 'Register',
      ru: 'Зарегистрироваться'
    }
  },
  Studio: {
    formName: {
      et: 'Stuudio nimi',
      en: 'Studio Name',
      ru: 'Название студии'
    },
    formDescription: {
      et: 'Kirjeldus',
      en: 'Description',
      ru: 'Описание'
    }
  },
  Judge: {
    ...judgeTranslations,
    scoreTechnique: {
      et: 'Tehnika',
      en: 'Technique',
      ru: 'Техника'
    },
    scoreArtistry: {
      et: 'Kunstilisus',
      en: 'Artistry',
      ru: 'Артистизм'
    }
  },
  Common: {
    save: {
      et: 'Salvesta',
      en: 'Save',
      ru: 'Сохранить'
    },
    cancel: {
      et: 'Tühista',
      en: 'Cancel',
      ru: 'Отмена'
    },
    delete: {
      et: 'Kustuta',
      en: 'Delete',
      ru: 'Удалить'
    },
    welcome: {
      et: 'Tere tulemast',
      en: 'Welcome',
      ru: 'Добро пожаловать'
    },
    events: {
      et: 'Sündmused',
      en: 'Events',
      ru: 'События'
    },
    eventPhoto: {
      et: 'Sündmuse foto',
      en: 'Event photo',
      ru: 'Фото события'
    },
    city: {
      et: 'Linn',
      en: 'City',
      ru: 'Город'
    },
    country: {
      et: 'Riik',
      en: 'Country',
      ru: 'Страна'
    },
    eventId: {
      et: 'Sündmuse ID',
      en: 'Event ID',
      ru: 'ID события'
    },
  },
  DanceExpress: {
    title: { et: "Dance Express", en: "Dance Express", ru: "Dance Express" },
    studioWorkspace: { et: "Stuudio tööruum", en: "Studio workspace", ru: "Рабочая область студии" },
    assignments: { et: "Minu ülesanded", en: "My assignments", ru: "Мои назначения" },
    noCurrentEdition: { et: "Ühtegi väljaannet pole veel tööks valitud", en: "No edition is ready yet", ru: "Пока нет выпуска для работы" },
    checkLater: { et: "Vaata hiljem uuesti, et avada Dance Expressi tööruum.", en: "Check back when the organizer has selected a Dance Express edition.", ru: "Вернитесь, когда организатор выберет выпуск Dance Express." },
    noAssignment: { et: "Selle väljaande jaoks pole sulle ülesannet määratud", en: "You have no assignment for this edition", ru: "У вас нет назначения на этот выпуск" },
    chooseStudio: { et: "Vali stuudio", en: "Choose a studio", ru: "Выберите студию" },
    noApplication: { et: "Selle väljaande jaoks saab esitada stuudio taotluse.", en: "You can apply for this edition on behalf of your studio.", ru: "Вы можете подать заявку на этот выпуск от имени своей студии." },
    taskLoadError: { et: "Tööruumi ei õnnestunud laadida", en: "Could not load your workspace", ru: "Не удалось загрузить рабочую область" },
    manageEditions: { et: "Halda festivali väljaandeid", en: "Manage festival editions", ru: "Управление выпусками фестиваля" },
    eventRecords: { et: "Kõik sündmuste kirjed", en: "All event records", ru: "Все записи о событиях" },
    noEdition: { et: "Väljaannet pole valitud", en: "No edition selected", ru: "Выпуск не выбран" },
    chooseEdition: { et: "Vali väljaanne, millega töötada.", en: "Choose the edition you want to work on.", ru: "Выберите выпуск для работы." },
    linkEdition: { et: "Seo Dance Expressi väljaanne sündmusega festivali väljaannete halduses.", en: "Link a Dance Express edition to an event in festival edition management.", ru: "Свяжите выпуск Dance Express с событием в разделе управления выпусками." },
    changeEdition: { et: "Muuda tööruumi väljaannet", en: "Change workspace edition", ru: "Сменить выпуск в рабочей области" },
    closeSelection: { et: "Sulge väljaande valik", en: "Close edition selection", ru: "Закрыть выбор выпуска" },
    workspaceEdition: { et: "Tööruumi väljaanne", en: "Workspace edition", ru: "Выпуск в рабочей области" },
    workspaceEditionHelp: { et: "Seda väljaannet kuvatakse korraldaja töölaual.", en: "This edition appears on the organizer dashboard.", ru: "Этот выпуск будет показан на панели организатора." },
    saveEdition: { et: "Salvesta tööruumi väljaanne", en: "Save workspace edition", ru: "Сохранить выпуск для рабочей области" },
    editionSaved: { et: "Tööruumi väljaanne on salvestatud.", en: "Workspace edition saved.", ru: "Выпуск для рабочей области сохранён." },
    loadError: { et: "Tööruumi väljaannet ei õnnestunud laadida", en: "Could not load the workspace edition", ru: "Не удалось загрузить выпуск для рабочей области" },
    saveError: { et: "Valikut ei õnnestunud kinnitada", en: "Could not confirm the selection", ru: "Не удалось подтвердить выбор" },
    refresh: { et: "Laadi valik uuesti", en: "Reload workspace selection", ru: "Обновить выбор выпуска" },
  },
  Events: {
    eventTimes: { et: "Sündmuse kellaajad", en: "Event times", ru: "Время проведения" },
    organizerContact: { et: "Korraldaja kontakt", en: "Organizer contact", ru: "Контакты организатора" },
    manageEvent: { et: "Sündmuse haldamine", en: "Manage event", ru: "Управление событием" },
    navigationEvent: { et: "Sündmus", en: "Event", ru: "Событие" },
    navigationRegistration: { et: "Registreerimine", en: "Registration", ru: "Регистрация" },
    navigationCompetition: { et: "Võistlus", en: "Competition", ru: "Конкурс" },
    sectionOverview: { et: "Ülevaade", en: "Overview", ru: "Обзор" },
    sectionSetup: { et: "Seaded", en: "Setup", ru: "Настройки" },
    sectionApplications: { et: "Taotlused", en: "Applications", ru: "Заявки" },
    sectionEntries: { et: "Etteasted", en: "Entries", ru: "Выступления" },
    sectionStaff: { et: "Personal", en: "Staff", ru: "Персонал" },
    sectionSchedule: { et: "Ajakava", en: "Schedule", ru: "Расписание" },
    sectionScoring: { et: "Hindamine", en: "Scoring", ru: "Оценивание" },
    sectionLive: { et: "Lava juhtimine", en: "Live console", ru: "Управление сценой" },
    sectionResults: { et: "Tulemused", en: "Results", ru: "Результаты" },
    emptyDiscovery: { et: "Praegu pole sirvimiseks sündmusi.", en: "There are no events to browse right now.", ru: "Сейчас нет доступных событий." },
    listTitle: {
      et: 'Sündmused',
      en: 'Events',
      ru: 'События'
    },
    listSubtitle: {
      et: 'Halda oma võistluste ajakava ja etappe.',
      en: 'Manage your competition schedule and stages.',
      ru: 'Управляйте расписанием и этапами соревнований.'
    },
    createTitle: {
      et: 'Loo sündmus',
      en: 'Create event',
      ru: 'Создать событие'
    },
    editTitle: {
      et: 'Muuda sündmust',
      en: 'Edit event',
      ru: 'Редактировать событие'
    },
    createButton: {
      et: 'Uus sündmus',
      en: 'New event',
      ru: 'Новое событие'
    },
    createSubmit: {
      et: 'Loo sündmus',
      en: 'Create event',
      ru: 'Создать событие'
    },
    saveChanges: {
      et: 'Salvesta muudatused',
      en: 'Save changes',
      ru: 'Сохранить изменения'
    },
    editButton: {
      et: 'Muuda',
      en: 'Edit',
      ru: 'Редактировать'
    },
    registerButton: {
      et: 'Registreeru',
      en: 'Register',
      ru: 'Зарегистрироваться'
    },
    nameLabel: {
      et: 'Sündmuse nimi',
      en: 'Event name',
      ru: 'Название события'
    },
    startsAtLabel: {
      et: 'Algab',
      en: 'Starts at',
      ru: 'Начало'
    },
    startsAt: {
      et: 'Algab',
      en: 'Starts at',
      ru: 'Начало'
    },
    endsAtLabel: {
      et: 'Lõpeb',
      en: 'Ends at',
      ru: 'Окончание'
    },
    endsAt: {
      et: 'Lõpeb',
      en: 'Ends at',
      ru: 'Окончание'
    },
    stageLabel: {
      et: 'Etapp',
      en: 'Stage',
      ru: 'Этап'
    },
    stagePreRegistration: {
      et: 'Eelregistreerimine',
      en: 'Pre-registration',
      ru: 'Предрегистрация'
    },
    stageRegistrationOpen: {
      et: 'Registreerimine avatud',
      en: 'Registration open',
      ru: 'Регистрация открыта'
    },
    stageDataReview: {
      et: 'Andmete kontroll',
      en: 'Data review',
      ru: 'Проверка данных'
    },
    stageFinalized: {
      et: 'Kinnitatud',
      en: 'Finalized',
      ru: 'Утверждено'
    },
    stageEnded: {
      et: 'Lõppenud',
      en: 'Ended',
      ru: 'Завершено'
    },
    stageCancelled: {
      et: 'Tühistatud',
      en: 'Cancelled',
      ru: 'Отменено'
    },
    venue: {
      et: 'Asukoht',
      en: 'Venue',
      ru: 'Место проведения'
    },
    createdAt: {
      et: 'Loodud',
      en: 'Created at',
      ru: 'Создано'
    },
    updatedAt: {
      et: 'Muudetud',
      en: 'Updated at',
      ru: 'Обновлено'
    },
    addStudio: {
      et: 'Lisa stuudio',
      en: 'Add studio',
      ru: 'Добавить студию'
    },
    noEventsYet: {
      et: 'Sündmusi pole veel',
      en: 'No events yet',
      ru: 'Пока нет событий'
    },
    createFirstEvent: {
      et: 'Loo esimene sündmus, et alustada registreerimist.',
      en: 'Create your first event to open registrations.',
      ru: 'Создайте первое событие, чтобы открыть регистрацию.'
    },
    loading: {
      et: 'Laen sündmusi...',
      en: 'Loading events...',
      ru: 'Загрузка событий...'
    },
    loadError: {
      et: 'Sündmuste laadimine ebaõnnestus.',
      en: 'Failed to load events.',
      ru: 'Не удалось загрузить события.'
    },
    submitError: {
      et: 'Sündmuse salvestamine ebaõnnestus.',
      en: 'Failed to save event.',
      ru: 'Не удалось сохранить событие.'
    },
    backToList: {
      et: 'Tagasi sündmuste juurde',
      en: 'Back to events',
      ru: 'Назад к событиям'
    },
    formHint: {
      et: 'Kellaajad on sinu kohaliku ajavööndi järgi.',
      en: 'Times are shown in your local timezone.',
      ru: 'Время указано в вашем часовом поясе.'
    },
    details : {
      et: 'Detailid',
      en: 'Details',
      ru: 'Детали'
    },
    learnMore : {
      et: 'Lisateave',
      en: 'Learn more',
      ru: 'Узнать больше'
    },
    moreInfo : {
      et: 'Rohkem teavet',
      en: 'More info',
      ru: 'Подробнее'
    },
    upcoming : {
      et: 'Eelseisvad sündmused',
      en: 'Upcoming events',
      ru: 'Предстоящее'
    },
    past : {
      et: 'Minevikusündmused',
      en: 'Past events',
      ru: 'Прошедшие события'
    },
    current : {
      et: 'Praegused sündmused',
      en: 'Current events',
      ru: 'Текущие события'
    },
  },
  Feedback: {
    fallback: { et: "Midagi läks valesti. Proovi uuesti.", en: "Something went wrong. Please try again.", ru: "Что-то пошло не так. Попробуйте ещё раз." },
    validation: { et: "Kontrolli märgitud välju.", en: "Check the highlighted fields.", ru: "Проверьте отмеченные поля." },
    selectedLanguage: { et: "Vali keel", en: "Choose language", ru: "Выберите язык" },
    items: { et: { one: "{count} kirje", other: "{count} kirjet" }, en: { one: "{count} item", other: "{count} items" }, ru: { one: "{count} запись", few: "{count} записи", many: "{count} записей", other: "{count} записи" } },
  },
} as const satisfies Record<string, Record<string, TranslationValue>>;

type Catalogue = typeof translations;
export type TranslationKey = { [S in keyof Catalogue]: { [K in keyof Catalogue[S]]: K extends string ? `${S}.${K}` : never }[keyof Catalogue[S]] }[keyof Catalogue];
type TextOf<V> = V extends string ? V : V extends object ? V[keyof V] : never;
type Placeholders<S> = S extends `${string}{${infer P}}${infer Rest}` ? P | Placeholders<Rest> : never;
type ValueAt<K extends TranslationKey> = K extends `${infer S}.${infer T}` ? S extends keyof Catalogue ? T extends keyof Catalogue[S] ? Catalogue[S][T] : never : never : never;
type Parameters<K extends TranslationKey> = Placeholders<TextOf<TextOf<ValueAt<K>>>>;
export type TranslationArgs<K extends TranslationKey> = [Parameters<K>] extends [never] ? [] : [params: { [P in Parameters<K>]: P extends "count" | "minimum" | "maximum" ? number : string | number }];
const catalogue: Record<string, Record<string, TranslationValue>> = translations;
export function translate(key: string, locale: unknown, params: Record<string, string | number> = {}): string {
  const language = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const [section, name] = key.split(".");
  let value: string | PluralText | undefined = catalogue[section]?.[name]?.[language];
  if (value && typeof value !== "string") {
    const count = params.count;
    value = typeof count === "number" && Number.isFinite(count) ? value[new Intl.PluralRules(language).select(count)] ?? value.other : undefined;
  }
  if (typeof value !== "string" || !value.trim()) { console.warn("Invalid translation key or locale"); return translations.Feedback.fallback[language]; }
  let invalid = false;
  const output = value.replace(/\{(\w+)\}/g, (_match, parameter: string) => {
    const item = params[parameter];
    if ((typeof item !== "number" && typeof item !== "string") || (typeof item === "number" && !Number.isFinite(item))) { invalid = true; return ""; }
    return typeof item === "number" ? formatNumber(item, language) : item;
  });
  if (invalid) { console.warn("Invalid translation parameters"); return translations.Feedback.fallback[language]; }
  return output;
}
export function getTranslation<K extends TranslationKey>(key: K, locale: Locale, ...args: TranslationArgs<K>): string {
  return translate(key, locale, args[0]);
}
