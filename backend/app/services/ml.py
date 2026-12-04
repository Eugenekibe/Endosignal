import os
import joblib
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "endosignal_lr.joblib")

FEATURE_LABELS = {
    "age": "Age",
    "chronic_pain_level": "Chronic pelvic or period pain level",
    "irregular_periods": "Irregular periods",
    "infertility": "Difficulty getting pregnant",
    "hormone_abnormality": "Hormone abnormality",
    "disabling_period_pain": "Period pain that stops daily activities",
    "pelvic_pain_between_periods": "Pelvic pain between periods",
    "heavy_bleeding": "Heavy bleeding during periods",
    "pain_during_sex": "Pain during or after sex",
    "pain_passing_urine_or_stool": "Pain passing urine or stool during periods",
    "bloating_or_nausea": "Bloating or nausea around periods",
    "family_history": "Family history of endometriosis",
    "days_missed_per_month": "Days missed per month due to symptoms",
}

_pipeline = None
_features = None
_explainer = None


def _load():
    global _pipeline, _features, _explainer
    if _pipeline is not None:
        return

    _pipeline = joblib.load(MODEL_PATH)

    # Feature order comes from the scaler's fitted feature_names_in_
    scaler = _get_scaler()
    if hasattr(scaler, "feature_names_in_"):
        _features = list(scaler.feature_names_in_)
    else:
        # Fallback: known order from the dataset (bmi excluded by the training group)
        _features = [
            "age", "irregular_periods", "chronic_pain_level", "infertility",
            "hormone_abnormality", "disabling_period_pain", "pelvic_pain_between_periods",
            "heavy_bleeding", "pain_during_sex", "pain_passing_urine_or_stool",
            "bloating_or_nausea", "family_history", "days_missed_per_month",
        ]

    # Build SHAP explainer
    try:
        import shap
        lr = _get_lr()
        # Use a zero background (mean-centred after scaling ≈ zeros)
        background = np.zeros((1, len(_features)))
        scaled_bg = scaler.transform(background)
        _explainer = shap.LinearExplainer(lr, scaled_bg, feature_perturbation="interventional")
    except Exception:
        _explainer = None


def _get_scaler():
    # Step name used by the training group is "scale"
    for name, step in _pipeline.steps:
        if "scaler" in type(step).__name__.lower() or name in ("scale", "scaler", "standardscaler"):
            return step
    return _pipeline.steps[0][1]


def _get_lr():
    for name, step in _pipeline.steps:
        if "logistic" in type(step).__name__.lower() or name in ("model", "lr", "logisticregression"):
            return step
    return _pipeline.steps[-1][1]


def predict(answers: dict) -> tuple[float, list[dict]]:
    _load()
    X = np.array([[answers[f] for f in _features]], dtype=float)
    prob = float(_pipeline.predict_proba(X)[0][1])
    top_factors = _explain(X)
    return round(prob, 4), top_factors


def _explain(X: np.ndarray) -> list[dict]:
    scaler = _get_scaler()

    if _explainer is not None:
        try:
            X_scaled = scaler.transform(X)
            shap_vals = _explainer.shap_values(X_scaled)
            vals = shap_vals[0] if hasattr(shap_vals, "__len__") and shap_vals.ndim == 2 else shap_vals
            impacts = list(zip(_features, vals.tolist()))
        except Exception:
            impacts = _coef_impacts(X, scaler)
    else:
        impacts = _coef_impacts(X, scaler)

    positive = [(f, v) for f, v in impacts if v > 0]
    positive.sort(key=lambda x: x[1], reverse=True)
    return [
        {"feature": f, "label": FEATURE_LABELS.get(f, f), "impact": round(v, 3)}
        for f, v in positive[:4]
    ]


def _coef_impacts(X: np.ndarray, scaler) -> list[tuple]:
    lr = _get_lr()
    X_scaled = scaler.transform(X)
    coefs = lr.coef_[0]
    return [(_features[i], float(coefs[i] * X_scaled[0][i])) for i in range(len(_features))]
