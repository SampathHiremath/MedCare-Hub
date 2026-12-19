from django.contrib.auth import authenticate
from rest_framework import status, permissions
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from appointments.forms import DoctorProfileForm
from .forms import RegisterForm, ProfileUpdateForm
from .serializers import UserSerializer


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_view(request):
    """Register a new patient or doctor using Django ModelForms."""
    data = request.data.copy()
    if data.get('date_of_birth') == '':
        data['date_of_birth'] = None

    user_form = RegisterForm(data)
    if not user_form.is_valid():
        return Response(user_form.errors, status=status.HTTP_400_BAD_REQUEST)

    role = user_form.cleaned_data.get('role', 'patient')

    # Validate doctor profile fields with DoctorProfileForm before creating user
    doctor_form = None
    if role == 'doctor':
        doctor_form = DoctorProfileForm(data)
        if not doctor_form.is_valid():
            return Response(doctor_form.errors, status=status.HTTP_400_BAD_REQUEST)

    user = user_form.save()

    if role == 'doctor' and doctor_form is not None:
        doctor = doctor_form.save(commit=False)
        doctor.user = user
        doctor.is_approved = False  # Admin approves before appearing in search
        doctor.save()

    return Response(
        {
            'message': 'Account registered successfully.',
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    """Authenticate user and return a DRF Token."""
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')

    if not username or not password:
        return Response(
            {'error': 'Username and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=username, password=password)
    if not user:
        return Response(
            {'error': 'Invalid username or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        'token': token.key,
        'user': UserSerializer(user).data,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    """Delete the user's current auth token."""
    Token.objects.filter(user=request.user).delete()
    return Response({'message': 'Logged out successfully.'})


@api_view(['GET', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def profile_view(request):
    """Get or update the authenticated user's profile using ProfileUpdateForm."""
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)

    data = request.data.copy()
    if data.get('date_of_birth') == '':
        data['date_of_birth'] = None

    form = ProfileUpdateForm(data, instance=request.user)
    if form.is_valid():
        user = form.save()
        return Response(UserSerializer(user).data)
    return Response(form.errors, status=status.HTTP_400_BAD_REQUEST)
