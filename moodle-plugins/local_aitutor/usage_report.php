<?php
// This file is part of Moodle - http://moodle.org/

require('../../config.php');
require_login();

$context = context_system::instance();
require_capability('moodle/site:config', $context);

$PAGE->set_url(new moodle_url('/local/aitutor/usage_report.php'));
$PAGE->set_context($context);
$PAGE->set_pagelayout('admin');
$PAGE->set_title(get_string('usagereport', 'local_aitutor'));
$PAGE->set_heading(get_string('usagereportheading', 'local_aitutor'));

echo $OUTPUT->header();
echo $OUTPUT->heading(get_string('usagereportheading', 'local_aitutor'));
echo html_writer::tag('p', get_string('usagereportintro', 'local_aitutor'));

$records = \local_aitutor\usage::get_recent(200);

if ($records === []) {
    echo $OUTPUT->notification(get_string('nousagerecords', 'local_aitutor'), 'info');
    echo $OUTPUT->footer();
    exit;
}

$table = new html_table();
$table->head = [
    get_string('usagereportuser', 'local_aitutor'),
    get_string('usagereportcourse', 'local_aitutor'),
    get_string('usagereportroute', 'local_aitutor'),
    get_string('usagereportprompt', 'local_aitutor'),
    get_string('usagereportcompletion', 'local_aitutor'),
    get_string('usagereporttotal', 'local_aitutor'),
    get_string('usagereporttier', 'local_aitutor'),
    get_string('usagereporttime', 'local_aitutor'),
];
$table->attributes['class'] = 'generaltable';

foreach ($records as $record) {
    $user = core_user::get_user($record->userid, 'id, firstname, lastname', IGNORE_MISSING);
    $username = $user ? fullname($user) : (string) $record->userid;
    $coursename = '-';
    if (!empty($record->courseid)) {
        $course = get_course($record->courseid, false);
        if ($course) {
            $coursename = format_string($course->shortname);
        }
    }

    $table->data[] = [
        s($username),
        s($coursename),
        s($record->route),
        (int) $record->prompt_tokens,
        (int) $record->completion_tokens,
        (int) $record->total_tokens,
        s($record->tier),
        userdate($record->timecreated),
    ];
}

echo html_writer::table($table);
echo $OUTPUT->footer();
