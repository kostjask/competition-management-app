import type { CmsLocale } from "@dance/schemas";
export const publicName = "Neposedõ";
export const festivalName = "Dance Express";

const et = {
  festivalSchedule: "Festivali ajakava", viewSchedule: "Vaata ajakava", localTime: "Kohalik aeg", studioWorkspace: "Stuudio töölaud",
  danceFestival: "Tantsufestival",
  betweenEditions: "Järgmise Dance Expressi info avaldame siin.",
  overview: "Ülevaade", viewRules: "Vaata reegleid", contactOrganizer: "Võta korraldajaga ühendust",
  registrationAvailable: "Veebis saab registreeruda", registrationUnavailable: "Veebis registreerumise link pole saadaval",
  noOrganizerContacts: "Korraldaja kontaktandmeid pole avaldatud.",
  policyWithoutContact: "Sündmuse tingimused on muutunud. Reeglid ja registreerimislink ootavad uut kinnitust.",
  noEditions: "Festivali väljaandeid pole veel avaldatud.", noRules: "Reegleid pole veel avaldatud.",
  resultsArchive: "Tulemuste arhiiv", noResults: "Tulemuste dokumente pole avaldatud.", resultEdition: "Väljaanne", resultDate: "Kuupäev",
  findClass: "Leia tantsutund", viewTimetable: "Vaata tunniplaani", classTimes: "Vaata aegu", joinNav: "Liitumine",
  noClasses: "Tantsutunde pole veel avaldatud.", noTimetable: "Tunniplaani pole veel avaldatud.",
  noPhotos: "Pilte pole veel avaldatud.", moreStudio: "Rohkem stuudio kohta",
  studio: "Tantsustuudio", festival: "Festivalid", home: "Avaleht", about: "Stuudiost", teachers: "Õpetajad", classes: "Tunnid", timetable: "Tunniplaan", join: "Liitumine", contact: "Kontakt", media: "Pildid", rules: "Reeglid", judges: "Žürii", registration: "Registreerimine", results: "Tulemused", editions: "Festivali väljaanded", upcoming: "Tulevased ja käimasolevad", past: "Varasemad väljaanded", undated: "Kuupäev täpsustamisel", empty: "Teave pole veel avaldatud.", missing: "Lehte ei leitud", missingText: "See leht pole avaldatud või aadress on muutunud.", unavailable: "Leht pole praegu kättesaadav", unavailableText: "Sisu ei õnnestunud laadida. Palun proovi uuesti.", retry: "Proovi uuesti", fallback: "See tekst on saadaval teises keeles:", policy: "Sündmuse tingimused on muutunud. Reeglid ja registreerimislink ootavad uut kinnitust. Küsi korraldajalt lisateavet.", contactAction: "Küsi liitumise kohta", externalAction: "Ava registreerimine", contactRegistration: "Registreerimisvõimaluste kohta küsi korraldajalt.", email: "E-post", phone: "Telefon", address: "Asukoht", dates: "Kuupäevad", deadline: "Registreerimise tähtaeg", timezone: "Ajavöönd", valid: "Kehtivus", from: "Alates", until: "Kuni", skip: "Liigu põhisisu juurde", language: "Keel", navigation: "Lehe jaotised", newTab: "väline link", resultLanguage: "Dokumendi keel", studioSite: "Stuudio veebileht", festivalsSite: "Festivalide veebileht", index: "Kõik väljaanded", dateUnknown: "Kuupäevad pole veel avaldatud", teachersForClass: "Õpetajad", classForSlot: "Tund", back: "Tagasi avalehele",
};
type Copy = { [K in keyof typeof et]: string };
const en: Copy = {
  festivalSchedule: "Festival schedule", viewSchedule: "View schedule", localTime: "Local time", studioWorkspace: "Studio workspace",
  danceFestival: "Dance festival",
  betweenEditions: "Details for the next Dance Express will appear here.",
  overview: "Overview", viewRules: "View rules", contactOrganizer: "Contact the organizer",
  registrationAvailable: "Online registration is available", registrationUnavailable: "No online registration link is available",
  noOrganizerContacts: "The organizer hasn’t published contact details.",
  policyWithoutContact: "The event policy has changed. Rules and the registration link await review.",
  noEditions: "Festival editions haven’t been published yet.", noRules: "Rules haven’t been published yet.",
  resultsArchive: "Results archive", noResults: "No results documents have been published.", resultEdition: "Edition", resultDate: "Date",
  findClass: "Find a class", viewTimetable: "View timetable", classTimes: "See class times", joinNav: "Joining",
  noClasses: "Classes haven’t been published yet.", noTimetable: "The timetable hasn’t been published yet.",
  noPhotos: "Photos haven’t been published yet.", moreStudio: "More about the studio",
  studio: "Dance studio", festival: "Festivals", home: "Home", about: "About", teachers: "Teachers", classes: "Classes", timetable: "Timetable", join: "Joining", contact: "Contact", media: "Photos", rules: "Rules", judges: "Judges", registration: "Registration", results: "Results", editions: "Festival editions", upcoming: "Upcoming and current", past: "Past editions", undated: "Dates to be confirmed", empty: "Information has not been published yet.", missing: "Page not found", missingText: "This page is unpublished or its address has changed.", unavailable: "Page temporarily unavailable", unavailableText: "The content could not be loaded. Please try again.", retry: "Try again", fallback: "This text is available in another language:", policy: "The event policy has changed. Rules and the registration link await review. Contact the organizer for current information.", contactAction: "Ask about joining", externalAction: "Open registration", contactRegistration: "Contact the organizer about registration options.", email: "Email", phone: "Phone", address: "Location", dates: "Dates", deadline: "Registration deadline", timezone: "Time zone", valid: "Valid dates", from: "From", until: "Until", skip: "Skip to main content", language: "Language", navigation: "Page sections", newTab: "external link", resultLanguage: "Document language", studioSite: "Studio website", festivalsSite: "Festival website", index: "All editions", dateUnknown: "Dates have not been published yet", teachersForClass: "Teachers", classForSlot: "Class", back: "Back to home",
};
const ru: Copy = {
  festivalSchedule: "Расписание фестиваля", viewSchedule: "Смотреть расписание", localTime: "Местное время", studioWorkspace: "Кабинет студии",
  danceFestival: "Танцевальный фестиваль",
  betweenEditions: "Информация о следующем Dance Express появится здесь.",
  overview: "Обзор", viewRules: "Посмотреть правила", contactOrganizer: "Связаться с организатором",
  registrationAvailable: "Доступна онлайн-регистрация", registrationUnavailable: "Ссылка для онлайн-регистрации недоступна",
  noOrganizerContacts: "Организатор не опубликовал контактные данные.",
  policyWithoutContact: "Условия события изменились. Правила и ссылка регистрации ожидают проверки.",
  noEditions: "Выпуски фестиваля пока не опубликованы.", noRules: "Правила пока не опубликованы.",
  resultsArchive: "Архив результатов", noResults: "Документы с результатами не опубликованы.", resultEdition: "Выпуск", resultDate: "Дата",
  findClass: "Найти занятие", viewTimetable: "Смотреть расписание", classTimes: "Смотреть время занятий", joinNav: "Как начать",
  noClasses: "Занятия пока не опубликованы.", noTimetable: "Расписание пока не опубликовано.",
  noPhotos: "Фотографии пока не опубликованы.", moreStudio: "Подробнее о студии",
  studio: "Танцевальная студия", festival: "Фестивали", home: "Главная", about: "О студии", teachers: "Преподаватели", classes: "Занятия", timetable: "Расписание", join: "Как присоединиться", contact: "Контакты", media: "Фотографии", rules: "Правила", judges: "Жюри", registration: "Регистрация", results: "Результаты", editions: "Выпуски фестиваля", upcoming: "Предстоящие и текущие", past: "Прошедшие выпуски", undated: "Даты уточняются", empty: "Информация пока не опубликована.", missing: "Страница не найдена", missingText: "Страница не опубликована или её адрес изменился.", unavailable: "Страница временно недоступна", unavailableText: "Не удалось загрузить материалы. Попробуйте ещё раз.", retry: "Попробовать снова", fallback: "Этот текст доступен на другом языке:", policy: "Условия события изменились. Правила и ссылка регистрации ожидают проверки. Уточните информацию у организатора.", contactAction: "Узнать о занятиях", externalAction: "Открыть регистрацию", contactRegistration: "Уточните возможности регистрации у организатора.", email: "Эл. почта", phone: "Телефон", address: "Место", dates: "Даты", deadline: "Срок регистрации", timezone: "Часовой пояс", valid: "Период действия", from: "С", until: "По", skip: "Перейти к содержимому", language: "Язык", navigation: "Разделы страницы", newTab: "внешняя ссылка", resultLanguage: "Язык документа", studioSite: "Сайт студии", festivalsSite: "Сайт фестивалей", index: "Все выпуски", dateUnknown: "Даты пока не опубликованы", teachersForClass: "Преподаватели", classForSlot: "Занятие", back: "На главную",
};
export const publicCopy: Record<CmsLocale, Copy> = { et, en, ru };
export const languageNames = { et: "Eesti", en: "English", ru: "Русский" } as const;
