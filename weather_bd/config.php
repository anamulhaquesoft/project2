<?php
declare(strict_types=1);

header('Content-Type: application/json');

// For production, store this in environment variables.
define('API_KEY', '83323abf57eff7a99847f1d70828315c');

echo json_encode([
    'key' => API_KEY
]);
