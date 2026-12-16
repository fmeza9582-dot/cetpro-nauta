from flask import Flask, render_template, request, redirect, url_for, send_from_directory, session, Response
import threading
import subprocess
import os
import re
import csv
import io
from datetime import datetime
from werkzeug.utils import secure_filename
from cetprobot_api import cetprobot_api

app = Flask(__name__)
app.register_blueprint(cetprobot_api)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'cetpro-nauta-2026-cambiar-en-servidor')
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INSCRIPCIONES_FILE = os.path.join(BASE_DIR, 'inscripciones.txt')
RECLAMOS_FILE = os.path.join(BASE_DIR, 'reclamos.txt')
CONTACTOS_FILE = os.path.join(BASE_DIR, 'contactos.txt')
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

CLAVE_ADMIN = 'cetpro2026'
_lock = threading.Lock()

def solo_digitos(valor):
    return re.sub(r'\D', '', str(valor or ''))
def dni_valido(dni):
    return bool(re.match(r'^\d{8}$', dni or ''))
def guardar_linea(archivo, linea):
    with _lock:
        with open(archivo, 'a', encoding='utf-8') as f:
            f.write(linea + '\n')

def guardar_archivo(archivo, dni, tipo):
    if not archivo or archivo.filename == '':
        return ''
    ext = archivo.filename.rsplit('.', 1)[-1].lower() if '.' in archivo.filename else 'jpg'
    if ext not in ('jpg','jpeg','png','webp','pdf'):
        ext = 'jpg'
    nombre = secure_filename(f"{dni}_{tipo}_{datetime.now().strftime('%H%M%S')}.{ext}")
    archivo.save(os.path.join(UPLOAD_FOLDER, nombre))
    return nombre

def pagina_exito(titulo, mensaje, detalle=''):
    return f"""<div style="font-family:sans-serif;text-align:center;margin-top:60px;padding:20px">
    <h1 style="color:#0A2A5E">{titulo}</h1><p>{mensaje}</p><p style="color:#475569">{detalle}</p>
    <br><a href="/" style="background:#0A2A5E;color:white;padding:12px 24px;border-radius:20px;text-decoration:none">Volver al inicio</a></div>"""

@app.route('/')
def inicio():
    return render_template('index.html')
@app.route('/noticias')
def noticias():
    return render_template('noticias.html')
@app.route('/cursos')
def cursos():
    return render_template('cursos.html')
@app.route('/curso/plataformas')
def curso_plataformas():
    return render_template('curso_plataformas.html')
@app.route('/curso/peluqueria')
def curso_peluqueria():
    return render_template('curso_peluqueria.html')
@app.route('/curso/panaderia')
def curso_panaderia():
    return render_template('curso_panaderia.html')
@app.route('/curso/corte')
def curso_corte():
    return render_template('curso_corte.html')
@app.route('/curso/estampado')
def curso_estampado():
    return render_template('curso_estampado.html')
@app.route('/curso/mantenimiento')
def curso_mantenimiento():
    return render_template('curso_mantenimiento.html')
@app.route('/curso/mecanica')
def curso_mecanica():
    return render_template('curso_mecanica.html')
@app.route('/curso/apoyo')
def curso_apoyo():
    return render_template('curso_apoyo.html')
@app.route('/matricula')
def matricula():
    return render_template('matricula.html')

@app.route('/inscripcion', methods=['GET', 'POST'])
def inscripcion():
    if request.method == 'POST':
        nombre = request.form.get('nombre', '').strip().title()
        dni = solo_digitos(request.form.get('dni', ''))
        celular = solo_digitos(request.form.get('celular', ''))
        correo = request.form.get('correo', '').strip().lower()
        fecha = request.form.get('fecha', '') or request.form.get('fecha_nac', '') or request.form.get('fecha_nacimiento', '')
        curso = (request.form.get('curso', '') or request.form.get('programa', '') or request.form.get('programa_interes', '')).strip()
        turno = request.form.get('turno', '').strip()
        turno_final = (request.form.get('turno_final', '') or turno).strip()
        if not turno_final:
            turno_final = 'Tarde - Noche (2:30 - 7:30 p.m.)'
        if not nombre or not dni_valido(dni) or not curso:
            return render_template('inscripcion.html', error='Revisa tus datos: nombre, DNI de 8 dígitos y programa de estudio son obligatorios.')
        existente = buscar_por_dni(dni)
        if existente:
            return redirect(url_for('subir_documentos', dni=dni))
        ficha = datetime.now().strftime('2026-%m%d-%H%M%S')
        fecha_registro = datetime.now().strftime('%d/%m/%Y %H:%M')
        guardar_linea(INSCRIPCIONES_FILE,
            f"{fecha_registro} | FICHA: {ficha} | {nombre} | DNI: {dni} | CEL: {celular} | CORREO: {correo} | {curso} | {turno_final} | FOTO:  | DNI_ARCHIVO:  | CERTIFICADO:  | APODERADO:  | ESTADO: Pendiente")
        return redirect(url_for('subir_documentos', dni=dni))
    return render_template('inscripcion.html')

@app.route('/subir-documentos/<dni>', methods=['GET', 'POST'])
def subir_documentos(dni):
    dni = solo_digitos(dni)
    a = buscar_por_dni(dni)
    if not a:
        return redirect('/inscripcion')
    if request.method == 'POST':
        foto = guardar_archivo(request.files.get('foto'), dni, 'foto')
        dni_archivo = guardar_archivo(request.files.get('dni_archivo'), dni, 'dni')
        certificado = guardar_archivo(request.files.get('certificado'), dni, 'certificado')
        dni_apoderado = guardar_archivo(request.files.get('dni_apoderado'), dni, 'apoderado')
        actualizar_documentos(dni, foto, dni_archivo, certificado, dni_apoderado)
        return redirect(f'/ficha/{dni}')
    return render_template('subir_documentos.html', alumno=a)

def actualizar_documentos(dni, foto, dni_archivo, certificado, apoderado):
    if not os.path.exists(INSCRIPCIONES_FILE): return
    with open(INSCRIPCIONES_FILE,'r',encoding='utf-8') as f: lineas=f.readlines()
    for i,l in enumerate(lineas):
        if f'DNI: {dni}' in l:
            if foto: l = re.sub(r'FOTO: [^|]*', f'FOTO: {foto}', l)
            if dni_archivo: l = re.sub(r'DNI_ARCHIVO: [^|]*', f'DNI_ARCHIVO: {dni_archivo}', l)
            if certificado: l = re.sub(r'CERTIFICADO: [^|]*', f'CERTIFICADO: {certificado}', l)
            if apoderado: l = re.sub(r'APODERADO: [^|]*', f'APODERADO: {apoderado}', l)
            lineas[i]=l
    with open(INSCRIPCIONES_FILE,'w',encoding='utf-8') as f: f.writelines(lineas)

def buscar_por_dni(dni_buscado):
    dni_buscado = solo_digitos(dni_buscado)
    if not dni_valido(dni_buscado) or not os.path.exists(INSCRIPCIONES_FILE):
        return None
    try:
        with open(INSCRIPCIONES_FILE, 'r', encoding='utf-8') as f:
            lineas = f.readlines()
    except OSError:
        return None
    for linea in reversed(lineas):
        if f'DNI: {dni_buscado}' in linea:
            partes = [p.strip() for p in linea.split('|')]
            d = {'fecha_registro': partes[0] if len(partes)>0 else '', 'ficha': '', 'nombre':'', 'dni':dni_buscado, 'celular':'', 'correo':'', 'curso':'', 'turno':'', 'turno_final':'', 'foto':'', 'dni_archivo':'', 'certificado':'', 'apoderado':'', 'estado':'Pendiente'}
            try:
                for p in partes:
                    if p.startswith('FICHA:'): d['ficha']=p.replace('FICHA:','').strip()
                    elif p.startswith('DNI:'): d['dni']=p.replace('DNI:','').strip()
                    elif p.startswith('CEL:'): d['celular']=p.replace('CEL:','').strip()
                    elif p.startswith('CORREO:'): d['correo']=p.replace('CORREO:','').strip()
                    elif p.startswith('FOTO:'): d['foto']=p.replace('FOTO:','').strip()
                    elif p.startswith('DNI_ARCHIVO:'): d['dni_archivo']=p.replace('DNI_ARCHIVO:','').strip()
                    elif p.startswith('CERTIFICADO:'): d['certificado']=p.replace('CERTIFICADO:','').strip()
                    elif p.startswith('APODERADO:'): d['apoderado']=p.replace('APODERADO:','').strip()
                    elif p.startswith('ESTADO:'): d['estado']=p.replace('ESTADO:','').strip()
                if len(partes)>2: d['nombre']=partes[2]
                if len(partes)>6: d['curso']=partes[6]
                if len(partes)>7: d['turno']=partes[7]; d['turno_final']=partes[7]
                return d
            except Exception:
                continue
    return None

def listar_todos():
    if not os.path.exists(INSCRIPCIONES_FILE): return []
    out=[]
    with open(INSCRIPCIONES_FILE,'r',encoding='utf-8') as f:
        for linea in f:
            if 'DNI:' not in linea: continue
            dni = solo_digitos(linea.split('DNI:')[1].split('|')[0]) if 'DNI:' in linea else ''
            a = buscar_por_dni(dni)
            if a and not any(x['dni']==a['dni'] for x in out):
                out.append(a)
    return list(reversed(out))

@app.route('/consultar-estado', methods=['GET', 'POST'])
@app.route('/verificar', methods=['GET', 'POST'])
def verificar():
    encontrado=None; buscado=False; dni_buscado=''
    if request.method=='POST':
        dni_buscado=solo_digitos(request.form.get('dni','')); buscado=True
        if dni_valido(dni_buscado): encontrado=buscar_por_dni(dni_buscado)
    return render_template('verificar.html', encontrado=encontrado, buscado=buscado, dni_buscado=dni_buscado)

@app.route('/ficha/<dni>')
def ficha_pdf(dni):
    a = buscar_por_dni(dni)
    if not a: return pagina_exito('No encontrado','No existe ficha con ese DNI',''),404
    return render_template('exito.html', nombre=a['nombre'], dni=a['dni'], celular=a['celular'], correo=a['correo'],
        fecha='', curso=a['curso'], turno=a['turno_final'], turno_final=a['turno_final'],
        ficha=a['ficha'], fecha_registro=a['fecha_registro'],
        foto=a.get('foto',''), dni_archivo=a.get('dni_archivo',''),
        certificado=a.get('certificado',''), dni_apoderado=a.get('apoderado',''),
        estado=a.get('estado','Pendiente'))

@app.route('/uploads/<nombre>')
def ver_upload(nombre):
    return send_from_directory(UPLOAD_FOLDER, secure_filename(nombre))

# ===== PANEL DIRECTORA =====
@app.route('/admin', methods=['GET','POST'])
def admin():
    if request.method=='POST':
        if request.form.get('clave')==CLAVE_ADMIN:
            session['admin']=True
        else:
            return render_template('admin_login.html', error='Clave incorrecta, intenta de nuevo')
    if session.get('admin')!=True:
        return render_template('admin_login.html')
    q = request.args.get('q','').lower()
    filtro = request.args.get('estado','')
    alumnos_todos = listar_todos()
    total = len(alumnos_todos)
    pend = len([a for a in alumnos_todos if a['estado']=='Pendiente'])
    aprob = len([a for a in alumnos_todos if a['estado']=='Aprobado'])
    rech = len([a for a in alumnos_todos if a['estado']=='Rechazado'])
    alumnos = alumnos_todos
    if q: alumnos=[a for a in alumnos if q in a['nombre'].lower() or q in a['dni'] or q in a['curso'].lower()]
    if filtro: alumnos=[a for a in alumnos if a['estado']==filtro]
    return render_template('admin.html', alumnos=alumnos, total=total, pend=pend, aprob=aprob, rech=rech, q=q, filtro=filtro)

@app.route('/admin/aprobar/<dni>')
def admin_aprobar(dni):
    if session.get('admin')!=True: return redirect('/admin')
    cambiar_estado(dni,'Aprobado'); return redirect('/admin')
@app.route('/admin/rechazar/<dni>')
def admin_rechazar(dni):
    if session.get('admin')!=True: return redirect('/admin')
    cambiar_estado(dni,'Rechazado'); return redirect('/admin')
@app.route('/admin/eliminar/<dni>')
def admin_eliminar(dni):
    if session.get('admin')!=True: return redirect('/admin')
    dni = solo_digitos(dni)
    if os.path.exists(INSCRIPCIONES_FILE):
        with open(INSCRIPCIONES_FILE,'r',encoding='utf-8') as f: lineas=f.readlines()
        lineas=[l for l in lineas if f'DNI: {dni}' not in l]
        with open(INSCRIPCIONES_FILE,'w',encoding='utf-8') as f: f.writelines(lineas)
    return redirect('/admin')

# --- NUEVO: LIMPIAR TODO + ACTUALIZAR ---
@app.route('/admin/limpiar-todo')
def admin_limpiar_todo():
    if session.get('admin')!=True: return redirect('/admin')
    if os.path.exists(INSCRIPCIONES_FILE):
        open(INSCRIPCIONES_FILE,'w',encoding='utf-8').close()
    return redirect('/admin')

@app.route('/admin/salir')
def admin_salir():
    session.clear(); return redirect('/admin')
@app.route('/admin/exportar')
def admin_exportar():
    if session.get('admin')!=True: return redirect('/admin')
    out=io.StringIO(); w=csv.writer(out); w.writerow(['Fecha','Ficha','Nombre','DNI','Celular','Correo','Curso','Turno','Estado'])
    for a in listar_todos(): w.writerow([a['fecha_registro'],a['ficha'],a['nombre'],a['dni'],a['celular'],a['correo'],a['curso'],a['turno_final'],a['estado']])
    return Response(out.getvalue(), mimetype='text/csv', headers={'Content-Disposition':'attachment; filename=matriculados_cetpro.csv'})

def cambiar_estado(dni, nuevo):
    if not os.path.exists(INSCRIPCIONES_FILE): return
    with open(INSCRIPCIONES_FILE,'r',encoding='utf-8') as f: lineas=f.readlines()
    for i,l in enumerate(lineas):
        if f'DNI: {dni}' in l:
            if 'ESTADO:' in l:
                lineas[i]=re.sub(r'ESTADO: [^|]+', f'ESTADO: {nuevo}', l)
            else:
                lineas[i]=l.rstrip('\n')+f' | ESTADO: {nuevo}\n'
    with open(INSCRIPCIONES_FILE,'w',encoding='utf-8') as f: f.writelines(lineas)

@app.route('/contacto', methods=['GET', 'POST'])
def contacto():
    if request.method == 'POST':
        nombre = request.form.get('nombre', 'Amigo').strip() or 'Amigo'
        programa = request.form.get('programa', '').strip()
        mensaje = request.form.get('mensaje', '').strip()
        correo = request.form.get('correo', '').strip()
        fecha = datetime.now().strftime('%d/%m/%Y %H:%M')
        guardar_linea(CONTACTOS_FILE, f"{fecha} | {nombre} | CORREO: {correo} | PROGRAMA: {programa} | MENSAJE: {mensaje}")
        return pagina_exito('Mensaje recibido!', f'Gracias <b>{nombre}</b>, recibimos tu mensaje sobre <b>{programa}</b>.', 'Te contactaremos pronto por WhatsApp o correo.')
    return render_template('contacto.html')

@app.route('/bienvenida')
def bienvenida():
    return render_template('bienvenida.html')
@app.route('/institucional')
def institucional():
    return render_template('institucional.html')
@app.route('/organigrama')
def organigrama():
    return render_template('organigrama.html')
@app.route('/plana-jerarquica')
def plana_jerarquica():
    return render_template('plana-jerarquica.html')
@app.route('/plana-docente')
def plana_docente():
    return render_template('plana-docente.html')
@app.route('/becas')
def becas():
    return render_template('becas.html')
@app.route('/transparencia')
def transparencia():
    return render_template('transparencia.html')
@app.route('/documentos-gestion')
def documentos_gestion():
    return render_template('documentos_gestion.html')
@app.route('/estadisticas')
def estadisticas():
    return render_template('estadisticas.html')
@app.route('/inversion-recursos')
def inversion_recursos():
    return render_template('inversion_recursos.html')
@app.route('/licenciamiento')
def licenciamiento():
    return render_template('licenciamiento.html')
@app.route('/tupa')
def tupa():
    return render_template('tupa.html')

@app.route('/libro-reclamaciones', methods=['GET', 'POST'])
def libro_reclamaciones():
    if request.method == 'POST':
        tipo = request.form.get('tipo', '').strip()
        nombres = request.form.get('nombres', '').strip().title()
        apellidos = request.form.get('apellidos', '').strip().title()
        dni = solo_digitos(request.form.get('dni', ''))
        correo = request.form.get('correo', '').strip().lower()
        telefono = solo_digitos(request.form.get('telefono', ''))
        programa = request.form.get('programa', '').strip()
        descripcion = request.form.get('descripcion', '').strip()
        pedido = request.form.get('pedido', '').strip()
        if not nombres or not dni_valido(dni) or not descripcion:
            return render_template('libro_reclamaciones.html', error='Completa nombres, DNI de 8 dígitos y descripción de tu reclamo.')
        fecha = datetime.now().strftime('%d/%m/%Y %H:%M')
        codigo = datetime.now().strftime('REC-2026-%m%d-%H%M%S')
        guardar_linea(RECLAMOS_FILE, f"FECHA: {fecha} | CODIGO: {codigo} | TIPO: {tipo} | NOMBRES: {nombres} {apellidos} | DNI: {dni} | CORREO: {correo} | TELEFONO: {telefono} | PROGRAMA: {programa} | DESCRIPCION: {descripcion} | PEDIDO: {pedido} | ---")
        return pagina_exito('Reclamo Registrado', f'Gracias <b>{nombres} {apellidos}</b>, tu <b>{tipo}</b> fue registrado correctamente.', f'Código: <b>{codigo}</b><br>Te contactaremos a <b>{correo or telefono}</b> en un plazo máximo de 15 días hábiles según Ley N° 29571.')
    return render_template('libro_reclamaciones.html')

@app.route('/qr')
def qr():
    return render_template('qr.html')
@app.route('/galeria')
def galeria():
    return redirect('/galeria/fotos')
@app.route('/galeria/fotos')
def galeria_fotos():
    return render_template('fotos.html')
@app.route('/galeria/videos')
def galeria_videos():
    return render_template('videos.html')
@app.route('/galeria/album/<nombre>')
def album(nombre):
    nombre_seguro = re.sub(r'[^a-zA-Z0-9_-]', '', nombre)
    return render_template('album.html', nombre=nombre_seguro)
@app.route('/nuestro-cetpro')
def nuestro_cetpro():
    return render_template('nuestro-cetpro.html')
@app.route('/juego')
def juego():
    return render_template('test.html')
@app.route('/juego/<nombre>')
def juego_dinamico(nombre):
    nombre_seguro = re.sub(r'[^a-zA-Z0-9_]', '', nombre)
    if nombre_seguro in ('tic', 'taller', 'ti'):
        return render_template('juego_plataformas.html')
    try:
        return render_template(f'juego_{nombre_seguro}.html')
    except Exception:
        return render_template('juego_plataformas.html')

@app.errorhandler(404)
def no_encontrada(e):
    return pagina_exito('Pagina no encontrada', 'La página que buscas no existe o cambió de dirección.', ''), 404
@app.errorhandler(500)
def error_servidor(e):
    return pagina_exito('Algo salio mal', 'Hubo un error. Inténtalo de nuevo o escríbenos por WhatsApp al 931 077 268.', ''), 500
@app.errorhandler(413)
def muy_grande(e):
    return pagina_exito('Archivo muy grande', 'Tu foto pesa más de 10MB. Tómale una foto más liviana o baja la calidad.', ''), 413
@app.after_request
def headers_seguridad(resp):
    resp.headers['X-Content-Type-Options'] = 'nosniff'
    resp.headers['X-Frame-Options'] = 'SAMEORIGIN'
    return resp

def abrir_navegador():
    if os.environ.get('ABRIR_NAVEGADOR', '1') == '1' and os.name == 'nt':
        try: subprocess.Popen('start msedge --new-tab http://127.0.0.1:5000', shell=True)
        except Exception: pass
if __name__ == '__main__':
    threading.Timer(1.5, abrir_navegador).start()
    puerto = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=puerto, debug=False, use_reloader=False)
    