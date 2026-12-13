# usage: python3 -I gen.py  (OPENAI_API_KEY in env). Same curl pattern as mehalech-vzakeini/tools/gen.py, own style.
import json, os, base64, subprocess, tempfile, time, concurrent.futures as cf
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'raw'); REF = os.path.join(D, 'ref')
STYLE = ("A rich oil painting with thick, visible impasto brushstrokes and warm glowing light, in exactly the same painterly style, "
         "colour palette and level of detail as the reference pictures. ")
BOYS = ("The same two Chassidish brothers as in the reference pictures: an older boy of about ten and a younger boy of about seven, "
        "with the same faces, black yarmulkes, long curled side-locks (payos), white long-sleeved shirts and black trousers. ")
RULES = (" Old Jerusalem stone setting. No women or girls anywhere in the picture. No domed buildings, no towers or steeples, "
         "no church-like buildings, no crosses, no Western Wall. Nothing in the picture has writing on it. Wide landscape composition.")
key = os.environ['OPENAI_API_KEY']
ITEMS = [
 ("n01-dawn", ["star"], False, "Dawn over the rooftops of an old stone neighbourhood in Jerusalem: a soft pink and gold sky, a few birds, warm lit windows, olive trees. No people at all."),
 ("n02-door", ["walk","star"], True, "Early morning: the two brothers step out of the blue wooden door of their stone house together, the older one holding the younger one's hand, both carrying small school bags."),
 ("n04-shoelace", ["walk","star"], True, "On a sunny stone lane with flowers, the older brother kneels to tie the younger brother's shoelace while the younger one smiles down at him."),
 ("n06-learning", ["star","brothers"], True, "Inside a sunlit cheder classroom with wooden tables and old leather seforim on the shelves, the two brothers sit side by side learning together from one large open sefer, the older one pointing to a line, the younger one leaning in close."),
 ("n07-share", ["star","walk"], True, "At recess in a stone courtyard, the two brothers sit on a low stone step and the older brother hands the younger brother the bigger half of a roll he has broken in two."),
 ("n08-ball", ["walk","star"], True, "The two brothers play ball together in a stone courtyard with an old olive tree, laughing, late morning sunlight."),
 ("n09-helpup", ["star","walk"], True, "The younger brother has tripped on old stone steps; the older brother kneels beside him and gently helps him up with a hand on his shoulder, and both are smiling."),
 ("n10-market", ["walk","star"], True, "The two brothers walk through a colourful outdoor fruit market under striped awnings, carrying a basket of fruit together between them; an elderly bearded man behind a fruit stand smiles at them."),
 ("n11-challah", ["walk","star"], True, "Friday afternoon: the two brothers carry wrapped challos home through a golden stone alley lined with potted flowers, the younger one holding his bag proudly."),
 ("n12-shabbos", ["star","brothers"], True, "Friday night at home: a Shabbos table with a white tablecloth, two glowing silver candlesticks, covered challos and a silver becher; a father with a full dark beard and long payos, in a black kapote and a fur shtreimel, makes kiddush while the two brothers stand beside him in their Shabbos clothes."),
 ("n13-dance", ["star","walk"], True, "A joyful simcha in a warmly lit hall: the two brothers dance hand in hand in a circle with their father and other bearded men and boys, all in black and white, golden light."),
 ("n15-zeidy", ["star","tribute"], True, "Golden hour: the two brothers walk to shul with their grandfather (the elderly man with the long white beard from the reference picture), one boy on each side holding his hands, along an old stone street."),
 ("n16-shul", ["star","brothers"], True, "Inside an old stone shul with warm sunbeams falling through arched windows, the two brothers stand side by side davening from small siddurim, a wooden aron kodesh with a plain velvet curtain behind them."),
 ("n17-climb", ["walk","star"], True, "Late afternoon: the older brother reaches down from an old stone wall to help the younger brother climb up beside him, the hills of Jerusalem behind them and the sky turning orange."),
 ("n20-night", ["brothers"], False, "Night over the old stone city of Jerusalem: a deep blue sky full of stars, warm lamplit windows, and the empty stone wall where the two boys sat, an olive tree beside it. No people at all."),
]
def one(it):
    name, refs, people, text = it
    dst = os.path.join(OUT, name + '.png')
    if os.path.exists(dst): return name + ' (kept)'
    prompt = STYLE + ("Use the reference pictures only for the style" + (" and to keep the same two boys" if people else "") + ". Paint a completely new scene: ") + (BOYS if people else "") + text + RULES
    err = ''
    for attempt in range(3):
        tmp = tempfile.mktemp(suffix='.json'); hdr = tempfile.mktemp(suffix='.txt')
        try:
            open(hdr, 'w').write('Authorization: Bearer ' + key + '\n'); os.chmod(hdr, 0o600)
            cmd = ['curl', '-s', '--noproxy', '*', '--max-time', '600', '-H', '@' + hdr, '-o', tmp,
                   'https://api.openai.com/v1/images/edits', '-F', 'model=gpt-image-2', '--form-string', 'prompt=' + prompt,
                   '-F', 'size=1536x1024', '-F', 'quality=high', '-F', 'n=1']
            for r in refs: cmd += ['-F', 'image[]=@' + os.path.join(REF, r + '.png')]
            rc = subprocess.run(cmd, capture_output=True).returncode
            if rc: raise Exception('curl exit %d' % rc)
            d = json.load(open(tmp))
            if 'data' not in d: raise Exception(json.dumps(d.get('error', d))[:300])
            open(dst, 'wb').write(base64.b64decode(d['data'][0]['b64_json']))
            return name + ' ok'
        except Exception as e:
            err = str(e)[:300]; time.sleep(5)
        finally:
            for f in (tmp, hdr):
                try: os.remove(f)
                except OSError: pass
    return name + ' FAILED ' + err
with cf.ThreadPoolExecutor(5) as ex:
    for r in ex.map(one, ITEMS): print(r, flush=True)
