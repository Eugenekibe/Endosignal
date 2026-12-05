"""All USSD screen texts. "CON " keeps the session open, "END " closes it."""

_SCREENS = {
    "en": {
        "welcome": "CON Karibu ENDOSIGNAL\n1. Register\n2. Login\n3. About",
        "about": "END ENDOSIGNAL helps women with severe period or pelvic pain get a clear "
                 "summary for their clinician. Not a diagnosis.",
        "create_pin": "CON Create a 4-digit PIN",
        "confirm_pin": "CON Confirm your PIN",
        "consent": "CON Your answers are private and only shared with your clinician through "
                   "a reference code.\n1. I agree\n2. Exit",
        "bad_pin": "END PIN must be 4 digits. Please dial again.",
        "pin_mismatch": "END PINs do not match. Please dial again.",
        "already_registered": "END Phone already registered. Dial again and choose 2 to login.",
        "registered": "END Registered! Check your SMS to start your symptom check.",
        "not_registered": "END Phone not registered. Dial again and choose 1 to register.",
        "enter_pin": "CON Enter your 4-digit PIN",
        "wrong_pin": "END Incorrect PIN.",
        "menu": "CON ENDOSIGNAL Menu\n1. New symptom check\n2. My last result\n0. Exit",
        "in_progress": "END You already have a symptom check in progress. Reply to the last "
                       "SMS, or send STOP to cancel.",
        "started": "END Your symptom check has started. Continue via SMS.",
        "last_result": "END Last result: {level}. Ref {ref}. Show this code to your clinician.",
        "no_results": "END No results yet.",
        "goodbye": "END Thank you for using ENDOSIGNAL.",
        "invalid": "END Invalid option. Please dial again.",
        "unsupported": "END Sorry, only Kenyan mobile numbers are supported.",
        "unavailable": "END Service unavailable. Please try again later.",
    },
    "sw": {
        "welcome": "CON Karibu ENDOSIGNAL\n1. Jisajili\n2. Ingia\n3. Kuhusu",
        "about": "END ENDOSIGNAL huwasaidia wanawake wenye maumivu makali ya hedhi au nyonga "
                 "kupata muhtasari wazi kwa daktari. Si utambuzi wa ugonjwa.",
        "create_pin": "CON Unda PIN ya tarakimu 4",
        "confirm_pin": "CON Thibitisha PIN yako",
        "consent": "CON Majibu yako ni siri na yanashirikiwa na daktari wako tu kupitia "
                   "nambari ya kumbukumbu.\n1. Nakubali\n2. Toka",
        "bad_pin": "END PIN lazima iwe tarakimu 4. Piga tena.",
        "pin_mismatch": "END PIN hazilingani. Piga tena.",
        "already_registered": "END Nambari tayari imesajiliwa. Piga tena uchague 2 kuingia.",
        "registered": "END Umesajiliwa! Angalia SMS kuanza ukaguzi wa dalili.",
        "not_registered": "END Nambari haijasajiliwa. Piga tena uchague 1 kujisajili.",
        "enter_pin": "CON Weka PIN yako ya tarakimu 4",
        "wrong_pin": "END PIN si sahihi.",
        "menu": "CON Menyu ya ENDOSIGNAL\n1. Ukaguzi mpya wa dalili\n2. Matokeo yangu ya "
                "mwisho\n0. Toka",
        "in_progress": "END Una ukaguzi unaoendelea. Jibu SMS ya mwisho, au tuma STOP "
                       "kusitisha.",
        "started": "END Ukaguzi wa dalili umeanza. Endelea kwa SMS.",
        "last_result": "END Matokeo ya mwisho: {level}. Nambari {ref}. Mwonyeshe daktari "
                       "nambari hii.",
        "no_results": "END Bado hakuna matokeo.",
        "goodbye": "END Asante kwa kutumia ENDOSIGNAL.",
        "invalid": "END Chaguo si sahihi. Piga tena.",
        "unsupported": "END Samahani, nambari za simu za Kenya pekee.",
        "unavailable": "END Huduma haipatikani. Jaribu tena baadaye.",
    },
}

# Shown right after "Register", before a language has been picked.
CHOOSE_LANGUAGE = "CON Choose language\n1. English\n2. Kiswahili"
LANGUAGES = {"1": "en", "2": "sw"}


def screen(lang: str, key: str, **values: str) -> str:
    return _SCREENS.get(lang, _SCREENS["en"])[key].format(**values)
