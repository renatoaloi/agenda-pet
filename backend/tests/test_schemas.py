import pytest
from pydantic import ValidationError

from src.domain.schemas import PetIn


def test_pet_type_must_be_supported() -> None:
    with pytest.raises(ValidationError):
        PetIn(customer_id="cliente-1", nome="Luna", peso="4kg", idade="2 anos", tipo="Iguana")
