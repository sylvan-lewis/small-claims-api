from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_finds_rule_and_cites_it():
    response = client.get("/search", params={"q": "substituted service"})
    assert response.status_code == 200
    top = response.json()["results"][0]
    assert top["number"] == "8.04"
    assert top["citation"] == "O. Reg. 258/98, r. 8.04"


def test_no_match_returns_empty_list():
    response = client.get("/search", params={"q": "parking ticket"})
    assert response.status_code == 200
    assert response.json()["results"] == []


def test_question_too_short_is_rejected():
    assert client.get("/search", params={"q": "a"}).status_code == 422

def test_plain_language_defence_deadline():
    response = client.get(
        "/search",
        params={"q": "someone sued me what is the deadline"},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["results"]) > 0
    assert data["results"][0]["number"] == "9.01"
    