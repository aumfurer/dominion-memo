import requests

query = "".join([
    "https://wiki.dominionstrategy.com/index.php/Special:CargoExport",
    "?tables=Components",
    "&fields=",
        "Name,",
        "Instructions,",
        "Cost_Coin,",
        "Cost_Potion,",
        "Cost_Debt,",
        "Types,",
        "Expansion,",
        "Purpose",
    "&format=json",
    "&limit=1000",
])

with open("card2s.js", 'w') as f:
    print("var all_cards = ", end="", file=f)
    print(requests.get(query).text, file=f)
