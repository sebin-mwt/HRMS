from fastapi import FastAPI , Depends , HTTPException , status
from app import models , auth
from app.database  import Base , engine, get_db
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.schemas import RegisterUser , LoginUser
from Routers import admin , staff
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(admin.router)
app.include_router(staff.routs)

origin =[

    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins = origin,
    allow_credentials = True ,
    allow_methods = ["*"],
    allow_headers = ["*"]
)

#api for register
@app.post('/register')
def register_user(data : RegisterUser ,db: Session = Depends(get_db)):

    exists = db.query(models.User).filter(models.User.email==data.email).first()
    
    if exists:

        raise HTTPException(status_code=409, detail="User already exists")
    
    hashed_pwd = auth.hash_password(data.password)

    role = db.query(models.Role).filter(models.Role.role == data.role).first()


    new_user = models.User(name = data.name ,
                           email = data.email,
                           password = hashed_pwd,
                           role_id = role.id,
                           designation = data.designation)
    
    try :

        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return {"success": True, "message": "user registered successfully"}
    
    except:

        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST , detail="Failed to register")

#api for login
@app.post('/login')
def login_user(data : LoginUser , db:Session = Depends(get_db)):

    user = db.query(models.User).filter(models.User.email==data.email).first()

    if not user:

        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    password_verified = auth.authenticate_password(data.password,user.password)

    role = db.query(models.Role).filter(models.Role.id == user.role_id).first()

    if not user or not password_verified :

        raise HTTPException(status_code=status.HTTP_406_NOT_ACCEPTABLE,detail="Incorrect password or username..")

    access_token = auth.create_access_token(data={"sub":user.email ,"role":role.role})

    data= {"access_token":access_token ,"token_type":"bearer", "user_data":{
        "email":user.email,
        "role":role.role    
    } }

    return data

