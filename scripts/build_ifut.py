"""python3 scripts/build_ifut.py [OKED_2_uzb.doc] — rebuild browser data."""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UZ = ROOT / 'research/data/uzbekistan'
TS = ROOT / 'research/data/tashkent'


def rows(path):
    with path.open(encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def extract(path):
    # Original Word 97 file contains a UTF-16 table followed by explanatory notes.
    s = path.read_bytes().decode('utf-16le', 'ignore')
    start = s.index('01.11.1\x07')
    end = s.index('\x07', s.index('99.00.0\x07', start) + 8)
    pairs = re.findall(r'(\d\d\.\d\d\.\d) *\x07([^\x07]+)', s[start:end])
    assert len(pairs) == len(dict(pairs)) == 683
    notes = s[end:s.rindex('99.00.0\x07')]
    headers = list(re.finditer(r'(\d\d\.\d\d) *\x07[^\x07]{1,350}\x07\x07', notes))
    assert {h[1] for h in headers} == {code[:5] for code, _ in pairs}
    scopes = {}
    for i, header in enumerate(headers):
        stop = headers[i+1].start() if i+1 < len(headers) else len(notes)
        body = re.split(r'\d\d\.\d\d\.\d *\x07', notes[header.end():stop])[0]
        if not body.strip() or '\x00' in body or '\x07' in body:
            continue
        scopes[header[1]] = '\n'.join(' '.join(line.split()) for line in body.split('\r') if line.strip())
    assert len(scopes) == 595
    (ROOT/'frontend/public/ifut-scope.json').write_text(json.dumps(scopes,ensure_ascii=False,indent=1)+'\n')
    letters = dict(zip('абвгдеёжзийклмнопрстуфхцчшъыьэюяўқғҳ',
                       "a b v g d e yo j z i y k l m n o p r s t u f x ts ch sh ’ i _ e yu ya o‘ q g‘ h".split()))
    def latin(name):
        name = re.sub(r'(^|[аеиоуўъ ])е', r'\1ye', name.lower())
        result = ''.join(letters.get(c, c) for c in name).replace('_','')
        return result[0].upper() + result[1:]
    with (UZ/'ifut.csv').open('w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['code','original','latin'])
        for code, name in pairs:
            name = ' '.join(name.split())
            writer.writerow([code, name, latin(name)])


def build():
    guides = {}
    for line in (UZ/'guides.txt').read_text().splitlines():
        codes, site, gear, staff = line.split('|')
        for key in codes.split():
            assert key not in guides
            guides[key] = [site, gear, staff]
    activities = {}
    for row in rows(UZ/'ifut.csv'):
        code = row['code']
        section = next(c for c, limit in zip('ABCDEFGHIJKLMNOPQRSTU',
            [3,9,33,35,39,43,47,53,56,63,66,68,75,82,84,85,88,93,96,98,99]) if int(code[:2]) <= limit)
        assert code[:2] in guides
        activities[code] = [row['latin'],row['original'],section]
    assert len(activities) == 683
    places = {r['soato']:[r['name_uz'].strip(),r['region_code'],int(r['value'])]
              for r in rows(ROOT/'data/siat/districts_annual.csv')
              if r['year']=='2026' and r['series']=='operating_business_entities' and r['level']!='republic'}
    local_wages = {r['code']:round(float(r['2026-Q3'])) for r in rows(UZ/'siat522.csv')}
    assert places.keys() <= local_wages.keys()
    wages = {r['code']:round(float(r['2026-Q3'])) for r in rows(TS/'wages_by_activity_national_quarterly.csv') if r['2026-Q3']}
    districts = dict(zip('Яккасарайский Мирзо-Улугбекский Юнусабадский Мирабадский Яшнабадский Шайхантахурский Янгихаётский Алмазарский Чиланзарский'.split(),
                         '287 269 266 273 290 277 292 280 294'.split()))
    rents = []
    for r in rows(TS/'rent_listings_hata_sample_2026-12-19.csv'):
        if r['flag'] or r['price_interpretation'] not in ('total','per_m2_stated'):
            continue
        district = '1726'+districts[r['district'].split()[0]]
        assert district in places
        rents.append(dict(district=district, url=r['url'], title=r['title'].strip(), date=r['created_at'],
                          area=float(r['area_m2_parsed']), usd=float(r['usd_total_month']), id=r['hata_id']))
    assert len(places)==220 and len(wages)==19
    support = [{k:r[k] for k in ('measure','where','business_types','applies_to','source_url','effective_from','figures')}
               for r in rows(TS/'government_measures.csv')
               if r['status']=='confirmed' and r['source_url'].startswith('https://')]
    out = dict(localWages=local_wages, support=support, activities=activities, guides=guides, places=places, wages=wages, rents=rents)
    (ROOT/'frontend/src/ifut.json').write_text(json.dumps(out, ensure_ascii=False, indent=1)+'\n')
    print(len(activities),len(places),len(rents))


if __name__ == '__main__':
    if len(sys.argv)>1:
        extract(Path(sys.argv[1]))
    build()
