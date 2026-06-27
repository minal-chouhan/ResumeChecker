const mongoose = require('mongoose');

/** //string
 * job description schema
 * resume text
 * self description
 * 
 * -match score : number {
 * }
 * 
 * technical questions :[{
 * -question : "",
 * -intention : "",
 * -answer:"",
 * }]
 * 
 * behavioral questions : [{
 * -question : "",
 * -intention : "",
 * -answer:"",}]
 * 
 * skill gaps : [{
 * -skill : "",
 * severity : {
 * type : string,
 * enum : ["low","medium","high"]
 * }
 * }]
 * preparation plan :[{
 * 
 * day:number
 * focus:string,
 * tasks:[string]
 * }]
 */