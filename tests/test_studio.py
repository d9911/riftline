import json
import threading
import unittest
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree
from studio.studio import HTTPServer, Studio


class TestStudio(unittest.TestCase):
    def test_preview(self):
        with HTTPServer(('127.0.0.1', 0), Studio) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            self.addCleanup(server.shutdown)
            url = f'http://127.0.0.1:{server.server_port}'
            self.assertIn(b'Riftline', urlopen(url).read())
            sample = urlopen(url+'/sample').read().decode().splitlines()[1:]
            rows = [list(map(float, s.split(','))) for s in sample]

            def paths(points, style='night', step=.36):
                data = json.dumps(dict(rows=points, step=step, style=style)).encode()
                req = Request(url+'/render', data, {'Content-Type':'application/json'})
                root = ElementTree.fromstring(urlopen(req).read())
                return [p.get('d') for p in root.findall('.//{*}path')]

            night = paths(rows)
            self.assertEqual(len(night), 91)
            self.assertEqual(night, paths(rows, 'day'))
            self.assertNotEqual(night, paths(rows, step=.6))
            self.assertEqual(paths([]), [])
            self.assertTrue(paths([[0, 0, 1, .1]]))
            with self.assertRaises(HTTPError) as error:
                paths([[1, 1, 1, 0]])
            self.assertEqual(error.exception.code, 400)
            server.shutdown()
