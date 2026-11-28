from pydantic import BaseModel, EmailStr


class EmailIn(BaseModel):
    email: EmailStr


class CodeIn(BaseModel):
    email: EmailStr
    code: str


class ProfileIn(BaseModel):
    first_name: str
    last_name: str
    mobile: str
    country: str
    city: str
    who_you_are: str
    demographic: str = "Choose not to answer"
    institution: str = ""
    bio: str = ""
    linkedin: str = ""
    agree_terms: bool
    agree_privacy: bool


class RoleIn(BaseModel):
    role: str
