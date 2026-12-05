# HBnB Evolution

A simplified Airbnb clone: users list places, add amenities and leave reviews.
Team project built at Holberton School.

## What's inside
| Part | Contents |
|---|---|
| [part1](part1) | Architecture: package, class and sequence diagrams |
| [part2](part2) | REST API with a layered design and Facade pattern (in-memory storage) |
| [part3](part3) | JWT authentication, admin/owner permissions, SQLAlchemy persistence |
| [part4](part4) | Web client in HTML, CSS and JavaScript |

## Stack
Python · Flask · Flask-RESTx · SQLAlchemy · SQLite · JWT · Bcrypt · JavaScript

## Run the API
```bash
cd part3/hbnb
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export SECRET_KEY="change-me-to-a-long-random-value"
python3 run.py
```
API docs: http://127.0.0.1:5000/api/v1/

## Authors
- [Mohamed Alshangiti](https://github.com/mohammedmustafa1427)
- [Hassan Alhuzali](https://github.com/Hassan-Alhuzali)
- [Asim Alhubaishi](https://github.com/asimhamidwo8)
