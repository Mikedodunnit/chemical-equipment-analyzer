from django.urls import path
from . import views, auth_views

urlpatterns = [
    path('auth/signup/', auth_views.SignUpView.as_view()),
    path('auth/signin/', auth_views.SignInView.as_view()),
    path('auth/signout/', auth_views.SignOutView.as_view()),
    path('auth/me/', auth_views.CurrentUserView.as_view()),
    path('auth/csrf/', auth_views.GetCSRFToken.as_view()),
    path('upload/', views.UploadCSVView.as_view()),
    path('summary/', views.DataSummaryView.as_view()),
    path('summary/<int:dataset_id>/', views.DataSummaryView.as_view()),
    path('summary-with-data/', views.DataSummaryWithDataView.as_view()),
    path('history/', views.HistoryView.as_view()),
    path('report/', views.PDFReportView.as_view()),
    path('report/<int:dataset_id>/', views.PDFReportView.as_view()),
]
