"""Find the rules that best match a question by counting shared words."""
import json
import re
from pathlib import Path

RULES = json.loads(Path(__file__).with_name("rules.json").read_text(encoding="utf-8"))

# Variance words that don't help us match questions to rules
STOP_WORDS = {
    "a", "an", "and", "are", "can", "do", "does", "for", "how", "i", "if", "in",
    "is", "it", "my", "of", "on", "or", "the", "to", "what", "when", "with",
}

SYNONYMS: dict[str, set[str]] = {
    "sued": {"claim", "defendant", "defence"},
    "deadline": {"days", "time", "period", "20"},
    "respond": {"defence", "file", "serve"},
    "answer": {"defence", "file"},
    "late": {"default", "noting"},
}

def expand_terms(tokens: set[str]) -> set[str]:
    """Return original tokens plus any mapped plain-language legal synonyms."""
    expanded = set(tokens)
    for token in tokens:
        if token in SYNONYMS:
            expanded.update(SYNONYMS[token])
    return expanded

def words(text):
    """Turn text into a set of lowercase words, without the common ones."""
    return set(re.findall(r"[a-z]+", text.lower())) - STOP_WORDS


def search_rules(question, limit=3):
    """Return the best-matching rules, highest score first."""
    question_words = expand_terms(words(question))
    results = []
    for rule in RULES:
        score = len(question_words & words(rule["heading"] + " " + rule["text"]))
        if score > 0:
            results.append({**rule, "score": score})
    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:limit]
