<?php
// This file is part of Moodle - http://moodle.org/

defined('MOODLE_INTERNAL') || die();

if ($hassiteconfig) {
    $settings = new admin_settingpage('local_aitutor', get_string('pluginname', 'local_aitutor'));

    $settings->add(new admin_setting_configcheckbox(
        'local_aitutor/enablesidebar',
        get_string('enablesidebar', 'local_aitutor'),
        get_string('enablesidebar_desc', 'local_aitutor'),
        1
    ));

    $settings->add(new admin_setting_configtext(
        'local_aitutor/workerurl',
        get_string('workerurl', 'local_aitutor'),
        get_string('workerurl_desc', 'local_aitutor'),
        'https://ai.understandtech.app/tutor',
        PARAM_URL
    ));

    $settings->add(new admin_setting_configtext(
        'local_aitutor/tokenexpiry',
        get_string('tokenexpiry', 'local_aitutor'),
        get_string('tokenexpiry_desc', 'local_aitutor'),
        300,
        PARAM_INT
    ));

    $settings->add(new admin_setting_configpasswordunmask(
        'local_aitutor/jwtsharedsecret',
        get_string('jwtsharedsecret', 'local_aitutor'),
        get_string('jwtsharedsecret_desc', 'local_aitutor'),
        ''
    ));

    $settings->add(new admin_setting_configselect(
        'local_aitutor/defaulttier',
        get_string('defaulttier', 'local_aitutor'),
        get_string('defaulttier_desc', 'local_aitutor'),
        'standard',
        [
            'standard' => get_string('tier_standard', 'local_aitutor'),
            'premium' => get_string('tier_premium', 'local_aitutor'),
        ]
    ));

    $settings->add(new admin_setting_configtext(
        'local_aitutor/dailytokenbudget_standard',
        get_string('dailytokenbudget_standard', 'local_aitutor'),
        get_string('dailytokenbudget_standard_desc', 'local_aitutor'),
        '50000',
        PARAM_INT
    ));

    $settings->add(new admin_setting_configtext(
        'local_aitutor/dailytokenbudget_premium',
        get_string('dailytokenbudget_premium', 'local_aitutor'),
        get_string('dailytokenbudget_premium_desc', 'local_aitutor'),
        '200000',
        PARAM_INT
    ));

    $ADMIN->add('localplugins', $settings);
}
