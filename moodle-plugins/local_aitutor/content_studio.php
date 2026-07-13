<?php
// This file is part of Moodle - http://moodle.org/

require('../../config.php');

$courseid = required_param('courseid', PARAM_INT);

$course = get_course($courseid);
require_login($course);

$context = context_course::instance($courseid);
require_capability('local/aitutor:managecontent', $context);

$PAGE->set_url(new moodle_url('/local/aitutor/content_studio.php', ['courseid' => $courseid]));
$PAGE->set_context($context);
$PAGE->set_pagelayout('incourse');
$PAGE->set_title(get_string('contentstudioheading', 'local_aitutor'));
$PAGE->set_heading(format_string($course->fullname));

$modinfo = get_fast_modinfo($courseid);
$modules = [];
foreach ($modinfo->get_cms() as $cm) {
    if (!$cm->uservisible || !in_array($cm->modname, ['page', 'label', 'book'], true)) {
        continue;
    }
    $modules[] = [
        'cmid' => $cm->id,
        'name' => format_string($cm->name, true, ['context' => $cm->context]),
        'modname' => $cm->modname,
    ];
}

$drafttypes = [
    'lesson_summary' => get_string('drafttype_lesson_summary', 'local_aitutor'),
    'quiz_draft' => get_string('drafttype_quiz_draft', 'local_aitutor'),
    'flashcards' => get_string('drafttype_flashcards', 'local_aitutor'),
    'scenario_variant' => get_string('drafttype_scenario_variant', 'local_aitutor'),
];

echo $OUTPUT->header();
echo $OUTPUT->heading(get_string('contentstudioheading', 'local_aitutor'));
echo html_writer::tag('p', get_string('contentstudiointro', 'local_aitutor'));

$draftsurl = new moodle_url('/local/aitutor/drafts.php', ['courseid' => $courseid]);
echo html_writer::div(
    html_writer::link($draftsurl, get_string('draftslinkstudio', 'local_aitutor'), ['class' => 'btn btn-outline-secondary btn-sm mb-3'])
);

if ($modules === []) {
    echo $OUTPUT->notification(get_string('contentstudionomodules', 'local_aitutor'), 'info');
    echo $OUTPUT->footer();
    exit;
}

echo html_writer::start_div('local-aitutor-content-studio card', [
    'id' => 'local-aitutor-content-studio',
    'data-courseid' => $courseid,
]);

echo html_writer::start_div('card-body');

echo html_writer::start_div('mb-3');
echo html_writer::label(get_string('contentstudiomodule', 'local_aitutor'), 'local-aitutor-module');
echo html_writer::start_tag('select', ['id' => 'local-aitutor-module', 'class' => 'form-select']);
echo html_writer::tag('option', get_string('choosedots'), ['value' => '']);
foreach ($modules as $module) {
    echo html_writer::tag('option', $module['name'] . ' (' . $module['modname'] . ')', ['value' => $module['cmid']]);
}
echo html_writer::end_tag('select');
echo html_writer::end_div();

echo html_writer::start_div('mb-3');
echo html_writer::label(get_string('contentstudiotype', 'local_aitutor'), 'local-aitutor-drafttype');
echo html_writer::start_tag('select', ['id' => 'local-aitutor-drafttype', 'class' => 'form-select']);
foreach ($drafttypes as $value => $label) {
    echo html_writer::tag('option', $label, ['value' => $value]);
}
echo html_writer::end_tag('select');
echo html_writer::end_div();

echo html_writer::start_div('mb-3');
echo html_writer::label(get_string('contentstudioexcerpt', 'local_aitutor'), 'local-aitutor-excerpt');
echo html_writer::tag('textarea', '', [
    'id' => 'local-aitutor-excerpt',
    'class' => 'form-control',
    'rows' => '12',
    'placeholder' => get_string('contentstudioexcerpt', 'local_aitutor'),
]);
echo html_writer::end_div();

echo html_writer::tag('button', get_string('contentstudiogenerate', 'local_aitutor'), [
    'type' => 'button',
    'id' => 'local-aitutor-generate',
    'class' => 'btn btn-primary',
]);

echo html_writer::div('', 'local-aitutor-studio-status mt-3', ['id' => 'local-aitutor-studio-status']);

echo html_writer::end_div();
echo html_writer::end_div();

$PAGE->requires->js_call_amd('local_aitutor/content_studio', 'init', [$courseid]);

echo $OUTPUT->footer();
