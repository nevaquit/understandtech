<?php
// This file is part of Moodle - http://moodle.org/

defined('MOODLE_INTERNAL') || die();

/**
 * Course navigation links for AI tutor tools.
 *
 * @param navigation_node $navigation
 * @param stdClass $course
 * @param context_course $context
 * @return void
 */
function local_aitutor_extend_navigation_course(navigation_node $navigation, stdClass $course, context_course $context) {
    if (!has_capability('local/aitutor:managecontent', $context)) {
        return;
    }

    $navigation->add(
        get_string('contentstudio', 'local_aitutor'),
        new moodle_url('/local/aitutor/content_studio.php', ['courseid' => $course->id]),
        navigation_node::TYPE_SETTING,
        null,
        'local_aitutor_content_studio'
    );

    $navigation->add(
        get_string('draftsheading', 'local_aitutor'),
        new moodle_url('/local/aitutor/drafts.php', ['courseid' => $course->id]),
        navigation_node::TYPE_SETTING,
        null,
        'local_aitutor_drafts'
    );
}
