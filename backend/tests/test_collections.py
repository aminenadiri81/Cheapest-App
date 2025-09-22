import pytest
from rest_framework import status

@pytest.mark.django_db
class TestCreateCollection:
    def test_if_user_anonymous_returns_401(self, api_client):
        # Arrange
        # Act
    
        response = api_client.post('/collections/', {'title': 'b'})
        # Assert
        assert response.status_code == status.HTTP_403_FORBIDDEN
        
    def test_if_user_not_admin_returns_403(self, api_client):
        # Arrange
        # Act
        api_client.force_authenticate(user={})
        response = api_client.post('/collections/', {'title': 'b'})
        # Assert
        assert response.status_code == status.HTTP_403_FORBIDDEN
        
        
    