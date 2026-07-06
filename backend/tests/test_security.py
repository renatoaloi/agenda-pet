from src.infrastructure.security import hash_password, verify_password


def test_hash_password_does_not_store_plain_text() -> None:
    password_hash = hash_password("1234")

    assert password_hash != "1234"
    assert verify_password("1234", password_hash)
    assert not verify_password("senha-errada", password_hash)
