from django import forms
from django.contrib.auth import get_user_model

User = get_user_model()


class RegisterForm(forms.ModelForm):
    """Django ModelForm for registering a new Patient or Doctor."""

    password = forms.CharField(min_length=6, widget=forms.PasswordInput)
    confirm_password = forms.CharField(min_length=6, widget=forms.PasswordInput)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'phone',
            'date_of_birth',
            'gender',
            'address',
        ]

    def clean_role(self):
        role = self.cleaned_data.get('role') or 'patient'
        # Prevent public self-registration as admin
        if role not in ('patient', 'doctor'):
            raise forms.ValidationError("Role must be either 'patient' or 'doctor'.")
        return role

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirm_password = cleaned_data.get('confirm_password')
        if password and confirm_password and password != confirm_password:
            self.add_error('confirm_password', "Passwords do not match.")
        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password'])
        if commit:
            user.save()
        return user


class ProfileUpdateForm(forms.ModelForm):
    """Django ModelForm for updating a logged-in user's profile."""

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'gender', 'address']
