from django.urls import path
from .views import RegisterView, MissingReportListCreateView, FoundReportListCreateView, LiveIdentifyView, MarkIdentifiedView, MissingReportDetailView, FoundReportDetailView, UserRoleView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    path('missing/create/', MissingReportListCreateView.as_view(), name='missing_create'),
    path('missing/list/', MissingReportListCreateView.as_view(), name='missing_list'),
    
    path('found/create/', FoundReportListCreateView.as_view(), name='found_create'),
    path('found/list/', FoundReportListCreateView.as_view(), name='found_list'),
    
    path('live-identify/', LiveIdentifyView.as_view(), name='live_identify'),
    path('mark-identified/', MarkIdentifiedView.as_view(), name='mark_identified'),
    
    path('missing/delete/<int:pk>/', MissingReportDetailView.as_view(), name='missing_delete'),
    path('found/delete/<int:pk>/', FoundReportDetailView.as_view(), name='found_delete'),
    path('found/update/<int:pk>/', FoundReportDetailView.as_view(), name='found_update'),
    path('auth/role/', UserRoleView.as_view(), name='user_role'),
]
