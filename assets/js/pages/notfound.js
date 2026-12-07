import { boot, done, $, notFound } from '../core.js';
await boot({});
notFound($('#main'), '페이지');
done();
