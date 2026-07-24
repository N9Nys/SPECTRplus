from django.urls import path

from . import views

app_name = 'core'

urlpatterns = [
    path('', views.home, name='home'),
    path('robot-demo/', views.robot_demo, name='robot_demo'),
]
