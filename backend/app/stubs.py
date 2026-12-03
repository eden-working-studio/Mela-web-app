"""A placeholder answer for endpoints nobody has built yet.

501 is not 2xx, so the phone keeps the request in its offline queue and tries again later:
nothing she sent is lost while the team is still building. Delete the not_built() call when you build yours.
"""
from fastapi import HTTPException


def not_built(owner: str):
    raise HTTPException(status_code=501, detail=f"Not built yet ({owner}). The phone keeps it and tries again later.")
