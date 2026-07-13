<?php
// This file is part of Moodle - http://moodle.org/

namespace local_aitutor\external;

defined('MOODLE_INTERNAL') || die();

require_once($CFG->libdir . '/externallib.php');

/**
 * Load lesson text excerpt from a course module for content generation.
 */
class get_module_excerpt extends \external_api {

    /**
     * @return \external_function_parameters
     */
    public static function execute_parameters(): \external_function_parameters {
        return new \external_function_parameters([
            'courseid' => new \external_value(PARAM_INT, 'Course id'),
            'cmid' => new \external_value(PARAM_INT, 'Course module id'),
        ]);
    }

    /**
     * @param int $courseid
     * @param int $cmid
     * @return array
     */
    public static function execute(int $courseid, int $cmid): array {
        global $DB;

        $params = self::validate_parameters(self::execute_parameters(), [
            'courseid' => $courseid,
            'cmid' => $cmid,
        ]);

        $context = \context_course::instance($params['courseid']);
        self::validate_context($context);
        require_capability('local/aitutor:managecontent', $context);

        $modinfo = get_fast_modinfo($params['courseid']);
        $cm = $modinfo->get_cm($params['cmid']);
        if (!in_array($cm->modname, ['page', 'label', 'book'], true)) {
            throw new \invalid_parameter_exception('Unsupported module type');
        }

        $excerpt = self::extract_text($cm, $DB);
        if ($excerpt === '') {
            throw new \moodle_exception('contentstudionomodules', 'local_aitutor');
        }

        return [
            'excerpt' => $excerpt,
            'modname' => $cm->modname,
            'modulename' => format_string($cm->name, true, ['context' => $cm->context]),
        ];
    }

    /**
     * @param \cm_info $cm
     * @param \moodle_database $DB
     * @return string
     */
    protected static function extract_text(\cm_info $cm, \moodle_database $DB): string {
        switch ($cm->modname) {
            case 'page':
                $page = $DB->get_record('page', ['id' => $cm->instance], 'content', MUST_EXIST);
                return trim(strip_tags($page->content));
            case 'label':
                $label = $DB->get_record('label', ['id' => $cm->instance], 'intro', MUST_EXIST);
                return trim(strip_tags($label->intro));
            case 'book':
                $chapters = $DB->get_records('book_chapters', ['bookid' => $cm->instance], 'pagenum ASC', 'content');
                return trim(strip_tags(implode("\n", array_map(static fn($c) => $c->content, $chapters))));
            default:
                return '';
        }
    }

    /**
     * @return \external_single_structure
     */
    public static function execute_returns(): \external_single_structure {
        return new \external_single_structure([
            'excerpt' => new \external_value(PARAM_RAW, 'Lesson text excerpt'),
            'modname' => new \external_value(PARAM_PLUGIN, 'Module type'),
            'modulename' => new \external_value(PARAM_TEXT, 'Module display name'),
        ]);
    }
}
