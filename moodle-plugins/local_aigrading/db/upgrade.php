<?php
// This file is part of Moodle - http://moodle.org/

defined('MOODLE_INTERNAL') || die();

/**
 * Upgrade script for local_aigrading.
 *
 * @param int $oldversion
 * @return bool
 */
function xmldb_local_aigrading_upgrade(int $oldversion): bool {
    global $DB;

    $dbman = $DB->get_manager();

    if ($oldversion < 2026061800) {
        upgrade_plugin_savepoint(true, 2026061800, 'local', 'aigrading');
    }

    if ($oldversion < 2026062200) {
        $table = new xmldb_table('aigrading_quiz_essays');
        if (!$dbman->table_exists($table)) {
            $table->add_field('id', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL, XMLDB_SEQUENCE);
            $table->add_field('attemptid', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('slot', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('userid', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('quizid', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('courseid', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('cmid', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL);
            $table->add_field('essaytext', XMLDB_TYPE_TEXT, null, null, XMLDB_NOTNULL);
            $table->add_field('ai_score', XMLDB_TYPE_NUMBER, '10', null, XMLDB_NOTNULL, null, '0');
            $table->add_field('ai_maxscore', XMLDB_TYPE_NUMBER, '10', null, XMLDB_NOTNULL, null, '100');
            $table->add_field('ai_feedback', XMLDB_TYPE_TEXT, null, null, null, null);
            $table->add_field('provider', XMLDB_TYPE_CHAR, '32', null, null, null);
            $table->add_field('prompt_version', XMLDB_TYPE_CHAR, '16', null, null, null);
            $table->add_field('timecreated', XMLDB_TYPE_INTEGER, '10', null, XMLDB_NOTNULL, null, '0');
            $table->add_key('primary', XMLDB_KEY_PRIMARY, ['id']);
            $table->add_key('attempt_slot', XMLDB_KEY_UNIQUE, ['attemptid', 'slot']);
            $table->add_index('quiz_user', XMLDB_INDEX_NOTUNIQUE, ['quizid', 'userid']);
            $dbman->create_table($table);
        }

        upgrade_plugin_savepoint(true, 2026062200, 'local', 'aigrading');
    }

    return true;
}
