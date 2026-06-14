import sys
import traceback

sys.path.append('c:\\aromi-ai-agent\\aromi-ai-agent\\backend')
try:
    from main import signup, UserCreate
    signup(UserCreate(username='test_direct', password='pwd'))
    print('Success')
except Exception as e:
    traceback.print_exc()
