const express = require('express');
const getrouter = express.Router();
const { ROLES, requireAuth, useOwnEmail } = require('../Middlewares/requireAuth');

const AllClassData = require('../Controllers/Teacher/Send_All_class');
const AllClasstudent = require('../Controllers/Student/AllClassStudent')
const All_Class_Std = require('../Controllers/Student/Student_Subjectwise')
const QrvarificationG1G2 = require('../Controllers/QrvarificationG1G2')
const AllEntries = require('../Controllers/AllEntries')

//student imports
const SingleClassDetail = require('../Controllers/Student/SingleClassDetails')
const VarifyLocation = require('../Controllers/Student/VarifyLocation')



//teacher Imports
const AttendByStudentEntry = require('../Controllers/Teacher/AttendanceByEntry');
const AllStudentAttendance = require('../Controllers/Teacher/AttendanceByCourse');

//Adminstrator Get Routes
const StudentDeletion = require('../Controllers/Adminstrator/DeleteStudent');


//COMMUNITY IMPORTS
const RetriveAllPost = require('../Controllers/CommunityStuff/RetriveAllPosts');
const ShowCommentOnPost = require('../Controllers/CommunityStuff/ShowCommentOnPost');
const FetchAllPost = require('../Controllers/CommunityStuff/FetchAllPosts')
const PostDetails = require('../Controllers/CommunityStuff/PostDetails')




//Adminstrator controllers
getrouter.get('/delete-student-adminstrator', requireAuth(ROLES.ADMIN), useOwnEmail('query', 'AdminEmail'), StudentDeletion)
getrouter.get('/get-all-class-adm', requireAuth(ROLES.TEACHER), useOwnEmail('query'), AllClassData);
getrouter.get('/get-all-class-students', requireAuth(ROLES.STUDENT), useOwnEmail('query'), AllClasstudent);
getrouter.get('/student-sub-detail-attendance', requireAuth(ROLES.STUDENT), useOwnEmail('query'), All_Class_Std);
getrouter.get('/qrvarification-of-user', requireAuth(ROLES.STUDENT), useOwnEmail('query'), QrvarificationG1G2);


//teachers routes
getrouter.get('/get-student-attendance-by-entry', requireAuth(ROLES.TEACHER, ROLES.ADMIN), AttendByStudentEntry)
getrouter.get('/get-attendace-all-course', requireAuth(ROLES.TEACHER, ROLES.ADMIN), AllStudentAttendance)
getrouter.get('/all-entries-of-user', requireAuth(ROLES.TEACHER, ROLES.ADMIN), AllEntries);


//Community  get routes
getrouter.get('/get-all-post', requireAuth(ROLES.STUDENT), useOwnEmail('query'), RetriveAllPost);
getrouter.get('/comments-of-post',ShowCommentOnPost);
getrouter.get('/all-posts',FetchAllPost);
getrouter.get('/get-post-details', requireAuth(ROLES.STUDENT, ROLES.TEACHER, ROLES.ADMIN), useOwnEmail('query'), PostDetails);


//student 
getrouter.get('/get-single-class-details', requireAuth(ROLES.STUDENT), useOwnEmail('query'), SingleClassDetail);
getrouter.get('/get-varify-location', requireAuth(ROLES.STUDENT), VarifyLocation);

module.exports = getrouter;
