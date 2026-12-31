<?php

// Let Symfony AssetMapper resolve virtual assets during local browser tests.
if (PHP_SAPI !== 'cli-server') {
    exit;
}
$public = dirname(__DIR__).'/public';
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (is_file($public.$path)) {
    return false;
}
$_SERVER['SCRIPT_FILENAME'] = $public.'/index.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
require $public.'/index.php';
