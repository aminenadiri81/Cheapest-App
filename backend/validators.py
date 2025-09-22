from django.core.exceptions import ValidationError

def validate_file_size(file):
    max_size = 2 * 1024 * 1024  # 2 MB limit
    if file.size > max_size:
        raise ValidationError('File too large. Size should not exceed 2 MiB.')