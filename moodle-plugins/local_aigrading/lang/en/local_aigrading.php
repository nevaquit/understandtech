<?php
// This file is part of Moodle - http://moodle.org/

defined('MOODLE_INTERNAL') || die();

$string['pluginname'] = 'AI-assisted grading';
$string['enabled'] = 'Enable AI grading';
$string['enabled_desc'] = 'When enabled, online-text assignment submissions are sent to the AI Gateway for rubric-based recommendations.';
$string['defaultrubric'] = 'Default rubric';
$string['defaultrubric_desc'] = 'Default rubric text used when an assignment intro does not define one.';
$string['reviewqueue'] = 'AI grading review queue';
$string['reviewtitle'] = 'Review AI recommendation';
$string['pending'] = 'Pending review';
$string['accepted'] = 'Accepted';
$string['modified'] = 'Modified';
$string['rejected'] = 'Rejected';
$string['learner'] = 'Learner';
$string['submission'] = 'Submission';
$string['airecommendation'] = 'AI recommendation';
$string['score'] = 'Score';
$string['feedback'] = 'Feedback';
$string['accept'] = 'Accept AI grade';
$string['modify'] = 'Modify and post';
$string['reject'] = 'Reject recommendation';
$string['noqueue'] = 'No submissions awaiting AI grading review.';
$string['nopermission'] = 'You do not have permission to review AI grades.';
$string['privacy:metadata:aigrading_recommendations'] = 'Stores AI grading recommendations and instructor decisions.';
$string['privacy:metadata:aigrading_audit_log'] = 'Immutable audit log of instructor grading actions.';
$string['privacy:metadata:submissiontext'] = 'Learner assignment submission text sent for AI grading.';
$string['privacy:metadata:reviewerid'] = 'Instructor who reviewed the AI recommendation.';
$string['privacy:metadata:timecreated'] = 'When the record was created.';
$string['privacy:metadata:timemodified'] = 'When the record was last modified.';
$string['privacy:metadata:auditaction'] = 'Instructor action recorded in the audit log.';
$string['enablequizessay'] = 'Enable quiz essay auto-grading';
$string['enablequizessay_desc'] = 'When enabled, low-stakes quiz essay responses are graded automatically via the AI Gateway on attempt submission.';
