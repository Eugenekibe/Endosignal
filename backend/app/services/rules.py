RED_FLAG_REASONS = {
    "sudden_severe_pain": "Sudden severe pelvic pain (possible surgical emergency)",
    "missed_period_with_pain": "Pelvic pain with a missed period (possible ectopic pregnancy)",
    "fever_with_pelvic_pain": "Fever with pelvic pain (possible pelvic infection)",
    "heavy_bleeding_with_dizziness": "Heavy bleeding with dizziness (possible haemorrhage)",
}


def check_red_flags(red_flags: dict) -> tuple[bool, list[str]]:
    reasons = [msg for flag, msg in RED_FLAG_REASONS.items() if red_flags.get(flag)]
    return bool(reasons), reasons
