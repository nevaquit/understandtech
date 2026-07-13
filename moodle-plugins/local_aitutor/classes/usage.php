<?php
// This file is part of Moodle - http://moodle.org/

declare(strict_types=1);

namespace local_aitutor;

defined('MOODLE_INTERNAL') || die();

/**
 * AI token usage audit persistence (webhook from Worker).
 */
class usage {

    /**
     * Record a usage audit row from the Worker webhook.
     *
     * @param int $userid User id.
     * @param int $courseid Course id.
     * @param string $route Worker route (tutor, grade, content, study-plan).
     * @param int $prompttokens Estimated prompt tokens.
     * @param int $completiontokens Estimated completion tokens.
     * @param int $totaltokens Total tokens.
     * @param string $tier Usage tier (standard|premium).
     * @return int Record id.
     */
    public static function record(
        int $userid,
        int $courseid,
        string $route,
        int $prompttokens,
        int $completiontokens,
        int $totaltokens,
        string $tier
    ): int {
        global $DB;

        $now = time();
        return (int) $DB->insert_record('aitutor_usage', (object) [
            'userid' => $userid,
            'courseid' => $courseid,
            'route' => $route,
            'prompt_tokens' => $prompttokens,
            'completion_tokens' => $completiontokens,
            'total_tokens' => $totaltokens,
            'tier' => $tier,
            'timecreated' => $now,
        ]);
    }

    /**
     * Recent usage rows for admin reporting.
     *
     * @param int $limit Max rows.
     * @return array<int, \stdClass>
     */
    public static function get_recent(int $limit = 100): array {
        global $DB;

        return $DB->get_records('aitutor_usage', null, 'timecreated DESC', '*', 0, $limit);
    }
}
