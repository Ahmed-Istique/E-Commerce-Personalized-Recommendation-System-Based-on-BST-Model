import requests
response = requests.post(
    "http://localhost:8000/recommend",
    json={"history": ["Toblerone Swiss Milk Chocolate Bar"], "region": "usa", "top_n": 3}
)
print(response.json())



