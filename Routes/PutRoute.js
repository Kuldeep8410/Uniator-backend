const express = require('express');
const putrouter = express.Router();
const { ROLES, requireAuth, useOwnEmail, ownDepartment } = require('../Middlewares/requireAuth');


const ToggleAttendance = require('../Controllers/Teacher/ToggleAttendance')
const AddQrData = require('../Controllers/AddQrByAdmin')
const SetAllowedLocation = require('../Controllers/Teacher/SetAllowedLocation')
const updateUserProfile = require('../Controllers/Student/Update-profile')



// COMMUNITY IMPORT
const Like = require('../Controllers/CommunityStuff/LikeOnPost');
const Dislike = require('../Controllers/CommunityStuff/DislikePost')
const CommnetOnPost = require('../Controllers/CommunityStuff/CommnetOnPost')


putrouter.put('/toggleattendance/:id', requireAuth(ROLES.TEACHER, ROLES.ADMIN), ownDepartment((req) => ({ _id: req.params.id })), ToggleAttendance);
putrouter.put('/addordetails', requireAuth(ROLES.ADMIN), useOwnEmail('body', 'AdminEmail'), AddQrData);
putrouter.put('/set-location-radius', requireAuth(ROLES.TEACHER, ROLES.ADMIN), ownDepartment((req) => ({ courseCode: String(req.body.courseCode) })), SetAllowedLocation)
putrouter.put('/update-user-profile', requireAuth(ROLES.STUDENT), useOwnEmail('query'), updateUserProfile);


//COMMUNITY PUT ROUTES
putrouter.put('/make-like-on-post/', requireAuth(ROLES.STUDENT), useOwnEmail('body'), Like);
putrouter.put('/make-dislike-on-post', requireAuth(ROLES.STUDENT), useOwnEmail('body'), Dislike);
putrouter.put('/make-a-comment', requireAuth(ROLES.STUDENT), useOwnEmail('body'), CommnetOnPost);

module.exports = putrouter
