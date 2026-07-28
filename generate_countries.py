import urllib.request
import json
import os

def generate():
    url = "https://raw.githubusercontent.com/mledoze/countries/master/dist/countries.json"
    print("Fetching countries from mledoze/countries dataset on GitHub...")
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
    except Exception as e:
        print(f"Error fetching data: {e}")
        return

    print(f"Fetched {len(data)} items. Filtering sovereign countries...")

    formatted_list = []
    sovereign_countries = []
    
    for c in data:
        common_name = c.get("name", {}).get("common", "")
        # Vatican City has unMember: True in this dataset.
        # Palestine has unMember: False, so we explicitly include it.
        is_sovereign = c.get("unMember", False) or common_name == "Palestine"
        
        if is_sovereign:
            sovereign_countries.append(c)

    # Sort alphabetically by country name
    sovereign_countries.sort(key=lambda x: x.get("name", {}).get("common", "").lower())
    
    for idx, c in enumerate(sovereign_countries, start=1):
        country_name = c.get("name", {}).get("common", "")
        
        # Get capital
        capitals = c.get("capital", [])
        capital = capitals[0] if capitals else ""
        
        # Specific overrides for capitals
        if country_name == "Nauru" and not capital:
            capital = "Yaren"
        elif country_name == "Switzerland" and not capital:
            capital = "Bern"
        elif country_name == "South Africa" and capital == "Pretoria":
            # Pretoria is correct, but let's make sure it's Pretoria (administrative)
            capital = "Pretoria"
            
        # Get currency name and code
        currencies = c.get("currencies", {})
        currency_code = ""
        currency_name = ""
        
        # Handle specific overrides/fallbacks
        if country_name == "Micronesia":
            currency_code = "USD"
            currency_name = "United States Dollar"
        elif currencies:
            # Get the first currency key
            currency_code = list(currencies.keys())[0]
            currency_name = currencies[currency_code].get("name", "")
        else:
            currency_code = "USD"
            currency_name = "United States Dollar"

        # Get flag emoji
        flag = c.get("flag", "")
        
        # Calculate alphabet starting letter (first letter of country name)
        alphabet = country_name[0].upper() if country_name else ""
        
        formatted_list.append({
            "id": idx,
            "country": country_name,
            "capital": capital,
            "currency": currency_name,
            "currencyCode": currency_code,
            "flag": flag,
            "alphabet": alphabet
        })

    print(f"Processed {len(formatted_list)} sovereign countries.")

    # Ensure directories exist
    os.makedirs(os.path.join("src", "data"), exist_ok=True)
    
    output_path = os.path.join("src", "data", "countries.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(formatted_list, f, indent=2, ensure_ascii=False)
        
    print(f"Successfully generated {output_path}")

if __name__ == "__main__":
    generate()
