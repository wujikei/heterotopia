import re
s = open(r'C:\Users\24085\Desktop\heterotopia\index.html', encoding='utf-8', errors='replace').read()
print('len', len(s))
print('script srcs:', re.findall(r'<script[^>]{0,160}src="([^"]+)"', s)[:8])
print('mentions 离线资源:', '离线资源' in s)
print('head:', s[:260].replace('\n', ' '))
