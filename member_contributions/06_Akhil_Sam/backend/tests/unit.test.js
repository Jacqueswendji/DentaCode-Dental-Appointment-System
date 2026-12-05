const {test}=require('node:test');const assert=require('node:assert/strict');
const Patient=require('../models/Patient');const User=require('../models/User');const Appointment=require('../models/Appointment');const role=require('../middleware/roleMiddleware');
test('patient requires identity and contact',()=>assert.ok(new Patient({}).validateSync().errors.email));
test('invalid appointment status rejected',()=>assert.ok(new Appointment({status:'bad'}).validateSync().errors.status));
test('user defaults to staff',()=>assert.equal(new User({}).role,'staff'));
test('staff cannot access admin route',()=>{let code;role('admin')({user:{role:'staff'}},{status(n){code=n;return this},json(){}},()=>assert.fail());assert.equal(code,403)});
test('admin allowed',()=>{let called=false;role('admin')({user:{role:'admin'}},{},()=>called=true);assert.ok(called)});
