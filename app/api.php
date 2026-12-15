 * Student Resource Hub — backend API.
 
<?php
/*
 * Student Resource Hub — backend API.
 * The page (js/script.js) calls this with fetch(). Every answer is JSON:
 *   success: true  + the data, or
 *   success: false + an error message.
 *
 *   GET    api.php          list all resources      -> { success, resources: [...] }
 *   POST   api.php          add a resource (JSON)   -> { success, resource: {...} }  (201)
 *   DELETE api.php?id=1     delete resource 1       -> { success, deleted: 1 }
 *
 * Status codes: 200 OK, 201 created, 400 bad JSON, 404 not found,
 * 405 wrong method, 409 duplicate, 422 invalid input, 500 server problem.
 */
<<<<<<< Updated upstream

// ----- 1. Settings -----

// Categories must match the <select> in index.html and categoryClasses in script.js.
const CATEGORIES = ['HTML', 'CSS', 'JavaScript', 'PHP', 'Git & GitHub', 'Accessibility', 'Design', 'Other'];

=======
 
// ----- 1. Settings -----
 
// Categories must match the <select> in index.html and categoryClasses in script.js.
const CATEGORIES = ['HTML', 'CSS', 'JavaScript', 'PHP', 'Git & GitHub', 'Accessibility', 'Design', 'Other'];
 
>>>>>>> Stashed changes
// On Wasmer, DATA_FILE (set in app.yaml) points to the persistent volume.
// Locally it falls back to data/data.json, which sits outside app/ so browsers can't download it.
$seedFile = __DIR__ . '/../data/data.json';
$file = getenv('DATA_FILE') ?: $seedFile;
<<<<<<< Updated upstream

// ----- 2. Helpers -----

=======
 
// ----- 2. Helpers -----
 
>>>>>>> Stashed changes
// Send a JSON answer with a status code, then stop.
function reply(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
<<<<<<< Updated upstream

function fail(string $message, int $status): void
{
    reply(['success' => false, 'error' => $message], $status);
}

// Count characters, not bytes, so "é" or an emoji counts as one.
function textLength(string $text): int
{
    return preg_match_all('/./su', $text);
}

// Only allow real http:// or https:// links (blocks javascript: and data: links).
function isValidUrl(string $url): bool
{
    if (filter_var($url, FILTER_VALIDATE_URL) === false) {
        return false;
    }
    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
    return $scheme === 'http' || $scheme === 'https';
}

=======
 
function fail(string $message, int $status): void
{
    reply(['success' => false, 'error' => $message], $status);
}
 
// Count characters, not bytes, so "é" or an emoji counts as one.
function textLength(string $text): int
{
    return preg_match_all('/./su', $text);
}
 
// Only allow real http:// or https:// links (blocks javascript: and data: links).
function isValidUrl(string $url): bool
{
    if (filter_var($url, FILTER_VALIDATE_URL) === false) {
        return false;
    }
    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
    return $scheme === 'http' || $scheme === 'https';
}
 
>>>>>>> Stashed changes
// Replace the file's contents with the new list.
function save($handle, array $items): void
{
    ftruncate($handle, 0);
    rewind($handle);
    // array_values() keeps it a JSON array after a delete.
    fwrite($handle, json_encode(array_values($items), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    fflush($handle);
<<<<<<< Updated upstream
}

// ----- 3. Open the data file -----

// First run on the host: the volume is empty, so copy in the starter data.
if (!file_exists($file)) {
    $starter = file_exists($seedFile) ? file_get_contents($seedFile) : '[]';
    if (file_put_contents($file, $starter) === false) {
        fail('Cannot create the data file', 500);
    }
}

$handle = fopen($file, 'r+');
if (!$handle) {
    fail('Cannot open the data file', 500);
}
// Lock the file so two requests can't overwrite each other. Released when the script ends.
flock($handle, LOCK_EX);
$items = json_decode(stream_get_contents($handle), true);
if (!is_array($items)) {
    $items = [];
=======
>>>>>>> Stashed changes
}
 
// ----- 3. Open the data file -----
 
// First run on the host: the volume is empty, so copy in the starter data.
if (!file_exists($file)) {
    $starter = file_exists($seedFile) ? file_get_contents($seedFile) : '[]';
    if (file_put_contents($file, $starter) === false) {
        fail('Cannot create the data file', 500);
    }
}
 
$handle = fopen($file, 'r+');
if (!$handle) {
    fail('Cannot open the data file', 500);
}
// Lock the file so two requests can't overwrite each other. Released when the script ends.
flock($handle, LOCK_EX);
$items = json_decode(stream_get_contents($handle), true);
if (!is_array($items)) {
    $items = [];
}
 
// ----- 4. Handle the request -----
<<<<<<< Updated upstream

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

=======
 
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
 
>>>>>>> Stashed changes
// GET: send back the whole list.
if ($method === 'GET') {
    reply(['success' => true, 'resources' => array_values($items)]);
}
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
// POST: add a new resource.
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        fail('Request body must be JSON', 400);
    }
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
    // Never trust input: default, convert to text, trim spaces.
    // The same rules as validateForm() in script.js, because JavaScript can be bypassed.
    $title       = trim((string) ($input['title'] ?? ''));
    $url         = trim((string) ($input['url'] ?? ''));
    $category    = trim((string) ($input['category'] ?? ''));
    $description = trim((string) ($input['description'] ?? ''));
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
    $titleLength = textLength($title);
    if ($titleLength < 3 || $titleLength > 100) {
        fail('Title must be 3–100 characters', 422);
    }
    if (!isValidUrl($url)) {
        fail('URL must start with http:// or https://', 422);
    }
    if (!in_array($category, CATEGORIES, true)) {
        fail('Choose a valid category', 422);
    }
    if (textLength($description) > 300) {
        fail('Description must be 300 characters or fewer', 422);
    }
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
    // Reject a link that is already listed.
    foreach ($items as $existing) {
        if (($existing['url'] ?? '') === $url) {
            fail('This resource already exists', 409);
        }
    }
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
    // New id = largest id in use + 1, so ids never repeat after a delete.
    $ids = array_column($items, 'id');
    $resource = [
        'id'          => $ids ? max($ids) + 1 : 1,
        'title'       => $title,
        'url'         => $url,
        'category'    => $category,
        'description' => $description,
        'createdAt'   => gmdate('c'),
    ];
    $items[] = $resource;
    save($handle, $items);
    reply(['success' => true, 'resource' => $resource], 201);
}
<<<<<<< Updated upstream

=======
 
>>>>>>> Stashed changes
// DELETE: remove the resource whose id is in the address.
if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    $left = array_filter($items, fn($item) => (int) ($item['id'] ?? 0) !== $id);
    if (count($left) === count($items)) {
        fail('Resource not found', 404);
    }
    save($handle, $left);
    reply(['success' => true, 'deleted' => $id]);
}
 
// Anything else (PUT, PATCH, ...) is not supported.
header('Allow: GET, POST, DELETE');
fail('Method not allowed', 405);
<<<<<<< Updated upstream
=======
 
 
>>>>>>> Stashed changes
