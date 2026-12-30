const jwt = require('jsonwebtoken');
const AdminModel = require('../Models/AdminModel');
const CourseModel = require('../Models/ClassModel');

const ROLES = { STUDENT: 'student', TEACHER: 'teacher', ADMIN: 'administrator' };

// Creates the login token. The role comes from the login route, never from the request.
function signToken(account, email, role) {
    return jwt.sign(
        { _id: account._id.toString(), email, role },
        process.env.JWT_SECRETE,
        { expiresIn: '24h' }
    );
}

function deny(res, status, message, code) {
    return res.status(status).json({ message, success: false, code });
}

// Allows only logged-in users with one of the given roles.
function requireAuth(...roles) {
    return (req, res, next) => {
        const [scheme, token] = (req.headers.authorization || '').split(' ');
        if (scheme !== 'Bearer' || !token) {
            return deny(res, 401, 'Please log in to continue', 'LOGIN_REQUIRED');
        }

        let user;
        try {
            user = jwt.verify(token, process.env.JWT_SECRETE, { algorithms: ['HS256'] });
        } catch (error) {
            return deny(res, 401, 'Your session has expired. Please log in again', 'LOGIN_REQUIRED');
        }

        // Tokens issued before this check existed have no usable email or role.
        if (typeof user.email !== 'string' || !Object.values(ROLES).includes(user.role)) {
            return deny(res, 401, 'Please log in again', 'LOGIN_REQUIRED');
        }
        if (!roles.includes(user.role)) {
            return deny(res, 403, 'You do not have permission to do this', 'FORBIDDEN');
        }

        req.user = user;
        next();
    };
}

// Replaces the email sent by the client with the one in the verified token,
// so nobody can act as another user by typing their email.
function useOwnEmail(source, field = 'email') {
    return (req, res, next) => {
        req[source] = { ...req[source], [field]: req.user.email };
        next();
    };
}

// Teachers can change only courses in their own department. Administrators can change any.
function ownDepartment(findCourse) {
    return async (req, res, next) => {
        if (req.user.role === ROLES.ADMIN) return next();
        try {
            const [teacher, course] = await Promise.all([
                AdminModel.findOne({ AdminEmail: req.user.email }).select('Department'),
                CourseModel.findOne(findCourse(req)).select('Department'),
            ]);
            if (!course) return deny(res, 404, 'Course not found', 'NOT_FOUND');
            if (!teacher || teacher.Department !== course.Department) {
                return deny(res, 403, 'This course belongs to another department', 'FORBIDDEN');
            }
            next();
        } catch (error) {
            console.error('Department check failed:', error.message);
            return deny(res, 500, 'Server error', 'SERVER_ERROR');
        }
    };
}

module.exports = { ROLES, signToken, requireAuth, useOwnEmail, ownDepartment };
