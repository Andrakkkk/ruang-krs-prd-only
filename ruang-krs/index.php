<?php
declare(strict_types=1);

// The local PHP demo only serves the public catalog. Selections stay in the browser.
try {
    $db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec(file_get_contents(dirname(__DIR__) . '/database/katalog.sql'));
    $sections = $db->prepare('SELECT letter, day, start, end, seats, lecturer
        FROM sections WHERE course_code = ? ORDER BY letter');
    $catalog = [];
    foreach ($db->query('SELECT code, name, semester, credits, grade, topics FROM courses ORDER BY position', PDO::FETCH_ASSOC) as $course) {
        $sections->execute([$course['code']]);
        $course['classes'] = $sections->fetchAll(PDO::FETCH_ASSOC);
        $catalog[] = $course;
    }
    $payload = json_encode($catalog, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    $script = '<script type="application/json" id="catalog-sqlite">' . $payload . '</script>';
    $template = file_get_contents(__DIR__ . '/index.html');
    header('Content-Type: text/html; charset=UTF-8');
    echo str_replace('</head>', $script . "\n</head>", $template);
} catch (Throwable $err) {
    error_log($err->getMessage());
    http_response_code(500);
    echo 'Katalog tidak dapat dimuat. Periksa ekstensi pdo_sqlite dan berkas database/katalog.sql.';
}
