// Checks that no sensitive route can be used without the right login.
// Models are replaced with stubs, so this never touches a real database.
process.env.JWT_SECRETE = 'test-secret';
const test = require('node:test');
const assert = require('node:assert');
const Module = require('node:module');
const path = require('node:path');

const redisPath = path.resolve(__dirname, '../client.js');
require.cache[redisPath] = Object.assign(new Module(redisPath), { exports: { get: async () => null, set: async () => 'OK' }, loaded: true });

const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../Models/UserSchema');
const Teacher = require('../Models/AdminModel');
const Administrator = require('../Models/AminstratorModel');
const Course = require('../Models/ClassModel');
const { ROLES, signToken } = require('../Middlewares/requireAuth');

const { STUDENT, TEACHER, ADMIN } = ROLES;
const protectedRoutes = [
    ['GET', '/get/delete-student-adminstrator', [ADMIN]],
    ['GET', '/get/get-all-class-adm', [TEACHER]],
    ['GET', '/get/get-all-class-students', [STUDENT]],
    ['GET', '/get/student-sub-detail-attendance', [STUDENT]],
    ['GET', '/get/qrvarification-of-user', [STUDENT]],
    ['GET', '/get/get-student-attendance-by-entry', [TEACHER, ADMIN]],
    ['GET', '/get/get-attendace-all-course', [TEACHER, ADMIN]],
    ['GET', '/get/all-entries-of-user', [TEACHER, ADMIN]],
    ['GET', '/get/get-all-post', [STUDENT]],
    ['GET', '/get/get-post-details', [STUDENT, TEACHER, ADMIN]],
    ['GET', '/get/get-single-class-details', [STUDENT]],
    ['GET', '/get/get-varify-location', [STUDENT]],
    ['POST', '/ClassCreate', [TEACHER]],
    ['POST', '/attendance-marking', [STUDENT]],
    ['DELETE', '/delete-course/CS101', [TEACHER, ADMIN]],
    ['POST', '/make-a-post', [STUDENT]],
    ['POST', '/upload-the-image', [STUDENT]],
    ['PUT', '/put/toggleattendance/64b000000000000000000001', [TEACHER, ADMIN]],
    ['PUT', '/put/addordetails', [ADMIN]],
    ['PUT', '/put/set-location-radius', [TEACHER, ADMIN]],
    ['PUT', '/put/update-user-profile', [STUDENT]],
    ['PUT', '/put/make-like-on-post/', [STUDENT]],
    ['PUT', '/put/make-dislike-on-post', [STUDENT]],
    ['PUT', '/put/make-a-comment', [STUDENT]],
];

let server, base, deleted;
const query = (value) => ({ select: async () => value, then: (ok, fail) => Promise.resolve(value).then(ok, fail) });
const account = { _id: '64b000000000000000000009' };
const tokenFor = (role, email = `${role}@test.com`) => signToken(account, email, role);

async function call(method, url, token, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(base + url, { method, headers, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
}

test.before(async () => {
    const app = express();
    app.use(express.json());
    app.use('/get', require('../Routes/GetRoute'));
    app.use('/put', require('../Routes/PutRoute'));
    app.use('/', require('../Routes/PostRoutes'));
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());
test.beforeEach(() => {
    deleted = [];
    User.findOne = () => query({ _id: 'student-1', email: 's@test.com' });
    User.findByIdAndDelete = async (id) => { deleted.push(id); return {}; };
    Administrator.findOne = ({ email }) => query(email === 'administrator@test.com' ? { email } : null);
    Teacher.findOne = () => query({ Department: 'CSE' });
    Course.findOne = () => query({ _id: 'course-1', Department: 'CSE' });
    Course.findByIdAndDelete = async (id) => { deleted.push(id); return {}; };
});

for (const [method, url, allowed] of protectedRoutes) {
    test(`${method} ${url} needs the right login`, async () => {
        const body = method === 'GET' ? undefined : {};
        assert.equal((await call(method, url, null, body)).status, 401, 'no token');
        const forged = jwt.sign({ email: 'administrator@test.com', role: ADMIN }, 'wrong-secret');
        assert.equal((await call(method, url, forged, body)).status, 401, 'forged token');
        for (const role of Object.values(ROLES).filter((r) => !allowed.includes(r))) {
            assert.equal((await call(method, url, tokenFor(role), body)).status, 403, `${role} is refused`);
        }
        assert.deepEqual(deleted, []);
    });
}

test('expired and old-style tokens are refused', async () => {
    const expired = jwt.sign({ email: 'a@test.com', role: ADMIN }, 'test-secret', { expiresIn: -1 });
    const old = jwt.sign({ email: 'a@test.com', role: 'Administrator' }, 'test-secret');
    for (const token of [expired, old]) assert.equal((await call('GET', '/get/delete-student-adminstrator', token)).status, 401);
});

test('knowing the admin email is not enough to delete a student', async () => {
    const url = '/get/delete-student-adminstrator?AdminEmail=administrator@test.com&userEmail=s@test.com';
    assert.equal((await call('GET', url)).status, 401);
    assert.equal((await call('GET', url, tokenFor(TEACHER))).status, 403);
    assert.equal((await call('GET', url, tokenFor(ADMIN, 'removed-admin@test.com'))).status, 401);
    assert.deepEqual(deleted, []);
    assert.equal((await call('GET', url, tokenFor(ADMIN))).status, 200);
    assert.deepEqual(deleted, ['student-1']);
});

test('a teacher can delete a course only in their own department', async () => {
    Teacher.findOne = () => query({ Department: 'ECE' });
    assert.equal((await call('DELETE', '/delete-course/CS101', tokenFor(TEACHER))).status, 403);
    assert.deepEqual(deleted, []);
    Teacher.findOne = () => query({ Department: 'CSE' });
    assert.equal((await call('DELETE', '/delete-course/CS101', tokenFor(TEACHER))).status, 200);
    assert.deepEqual(deleted, ['course-1']);
});

test('a student cannot edit another profile by changing the email', async () => {
    let looked;
    User.findOne = ({ email }) => { looked = email; return query(null); };
    await call('PUT', '/put/update-user-profile?email=victim@test.com', tokenFor(STUDENT, 'me@test.com'), {});
    assert.equal(looked, 'me@test.com');
});

test('each login returns a working token without the password hash', async () => {
    const password = await bcrypt.hash('secret1', 4);
    User.findOne = () => query({ ...account, email: 's@test.com', role: 'normal-user', password });
    Teacher.findOne = () => query({ ...account, AdminEmail: 't@test.com', role: 'Admin-user', password });
    Administrator.findOne = () => query({ ...account, email: 'a@test.com', role: 'Administrator', password });
    for (const [url, email, role] of [['/login', 's@test.com', STUDENT], ['/admin-login', 't@test.com', TEACHER], ['/adminstrator-login', 'a@test.com', ADMIN]]) {
        const res = await call('POST', url, null, { email, password: 'secret1' });
        assert.equal(res.status, 200);
        const claims = jwt.verify(res.body.token, 'test-secret');
        assert.deepEqual({ email: claims.email, role: claims.role, _id: claims._id }, { email, role, _id: account._id });
        assert.ok(!JSON.stringify(claims).includes(password));
    }
});
